const mongoose = require("mongoose");

const demoOnly = (req, res, next) => {
  const demoEnabled =
    process.env.DEMO_MODE === "true" &&
    mongoose.connection.name === "beeux_demo" &&
    process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_");

  if (!demoEnabled) {
    return res.status(404).send({
      message: "Not found",
    });
  }

  if (req.user?.role !== "client") {
    return res.status(403).send({
      message: "Access denied",
    });
  }

  req.demoVerification = true;

  return next();
};

module.exports = demoOnly;
