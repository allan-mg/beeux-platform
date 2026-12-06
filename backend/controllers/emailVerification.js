const crypto = require("crypto");

const User = require("../models/user");
const sendEmail = require("../utils/sendEmail");
const emailVerificationTemplate = require("../templates/emailVerification");

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const sendVerificationEmail = async (userId) => {
  const frontendUrl = process.env.FRONTEND_URL;

  if (!frontendUrl) {
    throw new Error("FRONTEND_URL is not configured");
  }

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const now = new Date();

  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

  const cooldown = new Date(Date.now() - 60 * 1000);

  const verificationUrl = new URL(
    `/verify-email/${token}`,
    frontendUrl,
  ).toString();

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      role: "client",
      isActive: { $ne: false },
      emailVerifiedAt: null,
      $or: [
        { emailVerificationSentAt: null },
        { emailVerificationSentAt: { $lte: cooldown } },
      ],
    },
    {
      $set: {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: expiresAt,
        emailVerificationSentAt: now,
      },
    },
    { new: true },
  );

  if (!user) {
    return false;
  }

  try {
    await sendEmail({
      to: user.email,
      ...emailVerificationTemplate(verificationUrl),
    });

    return true;
  } catch (error) {
    await User.updateOne(
      {
        _id: userId,
        emailVerificationTokenHash: tokenHash,
      },
      {
        $unset: {
          emailVerificationTokenHash: "",
          emailVerificationExpiresAt: "",
        },
      },
    );

    throw error;
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      const error = new Error("Enlace de verificación inválido.");
      error.statusCode = 400;
      throw error;
    }

    const tokenHash = hashToken(token);

    const user = await User.findOneAndUpdate(
      {
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: { $gt: new Date() },
        emailVerifiedAt: null,
        role: "client",
        isActive: { $ne: false },
      },
      {
        $set: {
          emailVerifiedAt: new Date(),
        },
        $unset: {
          emailVerificationTokenHash: "",
          emailVerificationExpiresAt: "",
          emailVerificationSentAt: "",
        },
      },
      { new: true },
    );

    if (!user) {
      const error = new Error(
        "El enlace es inválido, ya fue utilizado o ha expirado.",
      );
      error.statusCode = 400;
      throw error;
    }

    res.send({
      message: "Correo electrónico verificado correctamente.",
    });
  } catch (error) {
    next(error);
  }
};

const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      const error = new Error("El correo electrónico es obligatorio.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      role: "client",
      isActive: { $ne: false },
      emailVerifiedAt: null,
    });

    if (user) {
      try {
        await sendVerificationEmail(user._id);
      } catch (emailError) {
        console.error(
          "Verification email failed:",
          emailError.code || "EMAIL_SEND_ERROR",
        );
      }
    }

    res.send({
      message:
        "Si existe una cuenta pendiente de verificación, recibirás un correo electrónico. Espera al menos un minuto antes de solicitar otro.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendVerificationEmail,
  verifyEmail,
  resendVerificationEmail,
};
