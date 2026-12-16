const router = require("express").Router();

const {
  createOrder,
  getMyPendingOrders,
  getOrderById,
  createCheckoutSession,
} = require("../controllers/orders");

const { confirmOrderPayment } = require("../controllers/stripe");

const auth = require("../middlewares/auth");
const validateObjectId = require("../middlewares/validateObjectId");

router.post("/orders", auth, createOrder);
router.get("/orders/me/pending", auth, getMyPendingOrders);

router.get("/orders/:orderId", auth, validateObjectId("orderId"), getOrderById);

router.post(
  "/orders/:orderId/confirm-payment",
  auth,
  validateObjectId("orderId"),
  confirmOrderPayment,
);

router.post("/checkout/session", auth, createCheckoutSession);

module.exports = router;
