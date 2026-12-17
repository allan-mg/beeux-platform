const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const Stripe = require("stripe");
const Order = require("../models/order");
const Service = require("../models/service");
const Contract = require("../models/contract");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

const createOrder = async (req, res, next) => {
  const { serviceSlug, billingType = "one-time" } = req.body;

  try {
    if (!["one-time", "monthly", "yearly"].includes(billingType)) {
      const error = new Error("Invalid billing type");
      error.statusCode = 400;
      throw error;
    }

    const service = await Service.findOne({
      slug: serviceSlug,
      active: true,
    });

    if (!service) {
      const error = new Error("Service not found");
      error.statusCode = 404;
      throw error;
    }

    let amount = service.price;

    if (billingType === "yearly") {
      if (!service.yearlyPrice) {
        const error = new Error(
          "Yearly billing is not available for this service",
        );
        error.statusCode = 400;
        throw error;
      }

      amount = service.yearlyPrice;
    }

    const orderFilter = {
      user: req.user._id,
      service: service._id,
      billingType,
      status: "pending",
    };

    // Reutilizar una orden pendiente equivalente.
    const existingOrder = await Order.findOne(orderFilter);

    if (existingOrder) {
      return res.status(200).send(existingOrder);
    }

    try {
      const order = await Order.create({
        ...orderFilter,
        serviceName: service.name,
        serviceSlug: service.slug,
        amount,
        currency: service.currency,
      });

      return res.status(201).send(order);
    } catch (error) {
      // Resolver solicitudes concurrentes.
      if (error.code === 11000) {
        const concurrentOrder = await Order.findOne(orderFilter);

        if (concurrentOrder) {
          return res.status(200).send(concurrentOrder);
        }
      }

      throw error;
    }
  } catch (error) {
    return next(error);
  }
};

const getMyPendingOrders = async (req, res, next) => {
  try {
    const orders = await Order.aggregate([
      {
        $match: {
          user: req.user._id,
          status: { $in: ["pending", "paid"] },
          stripeCheckoutSessionId: {
            $type: "string",
            $ne: "",
          },
        },
      },
      {
        $lookup: {
          from: Contract.collection.name,
          localField: "_id",
          foreignField: "order",
          as: "matchingContracts",
        },
      },
      {
        $match: {
          $or: [
            {
              status: "pending",
            },
            {
              status: "paid",
              "matchingContracts.0": { $exists: false },
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          serviceName: 1,
          serviceSlug: 1,
          amount: 1,
          currency: 1,
          billingType: 1,
          status: 1,
          createdAt: 1,
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
    ]);

    return res.send(orders);
  } catch (error) {
    return next(error);
  }
};

const getOrderById = (req, res, next) => {
  Order.findOne({
    _id: req.params.orderId,
    user: req.user._id,
  })
    .then((order) => {
      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      res.send(order);
    })
    .catch(next);
};

const createCheckoutSession = async (req, res, next) => {
  const { orderId } = req.body;

  const createError = (message, statusCode) =>
    Object.assign(new Error(message), { statusCode });

  try {
    if (!mongoose.isObjectIdOrHexString(orderId)) {
      throw createError("Identificador de orden inválido.", 400);
    }

    const orderFilter = {
      _id: orderId,
      user: req.user._id,
    };

    const successUrl = `${frontendUrl}/checkout/success?orderId=${orderId}`;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      let order = await Order.findOne(orderFilter);

      if (!order) {
        throw createError("Orden no encontrada.", 404);
      }

      if (order.status === "paid") {
        return res.send({ url: successUrl });
      }

      if (order.status !== "pending") {
        throw createError("La orden no está disponible para pago.", 409);
      }

      // Consultar una sesión existente antes de crear otra.
      if (order.stripeCheckoutSessionId) {
        const existingSession = await stripe.checkout.sessions.retrieve(
          order.stripeCheckoutSessionId,
        );

        if (
          existingSession.payment_status === "paid" ||
          existingSession.status === "complete"
        ) {
          return res.send({ url: successUrl });
        }

        if (existingSession.status === "open" && existingSession.url) {
          return res.send({
            url: existingSession.url,
          });
        }

        if (
          existingSession.status !== "expired" ||
          existingSession.payment_status !== "unpaid"
        ) {
          throw createError("No se puede iniciar otro intento de pago.", 409);
        }

        // La sesión anterior expiró sin completar el pago.
        // Reservar atómicamente un nuevo intento.
        order = await Order.findOneAndUpdate(
          {
            ...orderFilter,
            status: "pending",
            stripeCheckoutSessionId: existingSession.id,
          },
          {
            $set: {
              stripeCheckoutSessionId: null,
              stripeCheckoutAttemptKey: randomUUID(),
              stripeCheckoutAttemptStartedAt: new Date(),
            },
          },
          { returnDocument: "after" },
        );

        if (!order) {
          continue;
        }
      }

      // Reservar una clave si todavía no existe un intento.
      if (!order.stripeCheckoutAttemptKey) {
        order = await Order.findOneAndUpdate(
          {
            ...orderFilter,
            status: "pending",
            stripeCheckoutSessionId: null,
            stripeCheckoutAttemptKey: null,
          },
          {
            $set: {
              stripeCheckoutAttemptKey: randomUUID(),
              stripeCheckoutAttemptStartedAt: new Date(),
            },
          },
          { returnDocument: "after" },
        );

        if (!order) {
          continue;
        }
      }

      // No reutilizar una clave demasiado antigua si
      // desconocemos el resultado del intento original.
      const attemptStartedAt = order.stripeCheckoutAttemptStartedAt?.getTime();

      const maxAttemptAge = 23 * 60 * 60 * 1000;

      if (!attemptStartedAt || Date.now() - attemptStartedAt >= maxAttemptAge) {
        throw createError(
          "Existe un intento de pago que requiere revisión. Contacta a soporte antes de volver a pagar.",
          409,
        );
      }

      const session = await stripe.checkout.sessions.create(
        {
          mode: "payment",

          line_items: [
            {
              price_data: {
                currency: order.currency.toLowerCase(),

                product_data: {
                  name: order.serviceName,
                },

                unit_amount: Math.round(order.amount * 100),
              },

              quantity: 1,
            },
          ],

          success_url: successUrl,
          cancel_url: `${frontendUrl}/checkout/${order._id}`,

          metadata: {
            orderId: order._id.toString(),
            userId: req.user._id.toString(),
          },
        },
        {
          idempotencyKey: order.stripeCheckoutAttemptKey,
        },
      );

      // Guardar la sesión únicamente si el intento
      // sigue siendo el mismo.
      const updatedOrder = await Order.findOneAndUpdate(
        {
          ...orderFilter,
          status: "pending",
          stripeCheckoutSessionId: null,
          stripeCheckoutAttemptKey: order.stripeCheckoutAttemptKey,
        },
        {
          $set: {
            stripeCheckoutSessionId: session.id,
          },
        },
        { returnDocument: "after" },
      );

      if (!updatedOrder) {
        continue;
      }

      if (session.status === "complete" || session.payment_status === "paid") {
        return res.send({ url: successUrl });
      }

      if (session.status === "open" && session.url) {
        return res.send({ url: session.url });
      }
    }

    throw createError(
      "No se pudo preparar la sesión de pago. Intenta nuevamente.",
      409,
    );
  } catch (error) {
    if (error.code === "idempotency_key_in_use") {
      return next(
        createError(
          "Ya estamos preparando tu pago. Intenta nuevamente en unos segundos.",
          409,
        ),
      );
    }

    return next(error);
  }
};

module.exports = {
  createOrder,
  getMyPendingOrders,
  getOrderById,
  createCheckoutSession,
};
