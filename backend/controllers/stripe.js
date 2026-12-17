const Stripe = require("stripe");

const Order = require("../models/order");
const Contract = require("../models/contract");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const confirmPaidSession = async (session) => {
  if (
    session.mode !== "payment" ||
    session.payment_status !== "paid" ||
    session.status !== "complete" ||
    !session.payment_intent
  ) {
    const error = new Error("El pago todavía no está confirmado.");
    error.statusCode = 409;
    throw error;
  }

  const order = await Order.findOne({
    _id: session.metadata?.orderId,
    stripeCheckoutSessionId: session.id,
  });

  if (!order) {
    const error = new Error("No se encontró la orden asociada.");
    error.statusCode = 404;
    throw error;
  }

  if (
    String(order.user) !== session.metadata?.userId ||
    session.amount_total !== Math.round(order.amount * 100) ||
    session.currency !== order.currency.toLowerCase()
  ) {
    const error = new Error("Los datos del pago no coinciden con la orden.");
    error.statusCode = 400;
    throw error;
  }

  if (!["pending", "paid"].includes(order.status)) {
    const error = new Error("La orden no puede confirmarse.");
    error.statusCode = 409;
    throw error;
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      stripeCheckoutSessionId: session.id,
      status: { $in: ["pending", "paid"] },
    },
    {
      $set: {
        status: "paid",
        stripePaymentIntentId: session.payment_intent,
      },
    },
    {
      returnDocument: "after",
    },
  );

  if (!updatedOrder) {
    const error = new Error("No se pudo confirmar la orden.");
    error.statusCode = 409;
    throw error;
  }

  // Buscar primero si la orden ya tiene un contrato.
  let contract = await Contract.findOne({
    order: updatedOrder._id,
  });

  if (!contract) {
    try {
      contract = await Contract.create({
        user: updatedOrder.user,
        order: updatedOrder._id,
        service: updatedOrder.service,
        serviceName: updatedOrder.serviceName,
        status: "awaiting_legal_data",
      });
    } catch (error) {
      // Otra solicitud pudo haber creado el contrato simultáneamente.
      if (error.code !== 11000) {
        throw error;
      }

      contract = await Contract.findOne({
        order: updatedOrder._id,
      });

      if (!contract) {
        throw error;
      }
    }
  }

  return {
    order: updatedOrder,
    contract,
  };
};

const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (error) {
    return res.status(400).send({
      message: `Webhook error: ${error.message}`,
    });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      if (session.payment_status === "paid") {
        await confirmPaidSession(session);
      }
    }

    return res.status(200).send({
      received: true,
    });
  } catch (error) {
    console.error("Stripe webhook processing error:", error);

    return res.status(500).send({
      message: "Webhook processing error",
    });
  }
};

const confirmOrderPayment = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user._id,
    });

    if (!order) {
      const error = new Error("Orden no encontrada.");
      error.statusCode = 404;
      throw error;
    }

    if (!order.stripeCheckoutSessionId) {
      const error = new Error("La orden no tiene una sesión de pago.");
      error.statusCode = 409;
      throw error;
    }

    if (!["pending", "paid"].includes(order.status)) {
      const error = new Error("La orden no puede confirmarse.");
      error.statusCode = 409;
      throw error;
    }

    const session = await stripe.checkout.sessions.retrieve(
      order.stripeCheckoutSessionId,
    );

    const result = await confirmPaidSession(session);

    return res.send({
      message: "Pago confirmado correctamente.",
      orderId: result.order._id,
      status: result.order.status,
      contractId: result.contract._id,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  handleStripeWebhook,
  confirmOrderPayment,
};
