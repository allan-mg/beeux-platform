require("dotenv").config();

const sendEmail = require("./sendEmail");

const testEmail = async () => {
  try {
    const recipient = process.argv[2];

    if (!recipient) {
      throw new Error("Please provide a recipient email");
    }

    const result = await sendEmail({
      to: recipient,
      subject: "BeeUX - Prueba de correo electrónico",
      text: "El servicio de correo de BeeUX funciona correctamente.",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 24px;">
          <h1 style="color: #E9B92E;">BeeUX</h1>

          <h2>¡Conexión exitosa!</h2>

          <p>
            Nuestro sistema de correo electrónico funciona correctamente.
          </p>

          <p>Este mensaje fue enviado desde el backend de BeeUX.</p>

          <hr />

          <p>BeeUX Digital Marketing</p>
          <p>Colaboramos, creamos, convertimos.</p>
        </div>
      `,
    });

    console.log("Email sent successfully:", result);
  } catch (error) {
    console.error("Email error:", error.message);
    process.exitCode = 1;
  }
};

testEmail();
