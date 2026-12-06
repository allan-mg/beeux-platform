const path = require("path");

const emailVerificationTemplate = (verificationUrl) => ({
  subject: "BeeUX | Verifica tu correo electrónico",

  attachments: [
    {
      filename: "beeux-logo.png",
      path: path.join(__dirname, "../assets/brand/beeux-logo.png"),
      cid: "logo@beeux.mx",
      contentType: "image/png",
      contentDisposition: "inline",
    },
  ],

  text: `
¡Bienvenido a BeeUX!

Gracias por crear tu cuenta.

Verifica tu correo electrónico:
${verificationUrl}

Este enlace expira en 24 horas.

Si no creaste esta cuenta, ignora este mensaje.

BeeUX Digital Marketing
  `,

  html: `
    <div style="background:#f4f4f4;padding:32px 16px;font-family:Arial,sans-serif;">
      <div style="max-width:560px;margin:auto;background:#ffffff;padding:32px;border-radius:12px;">

        <div style="text-align:center;margin-bottom:32px;">
          <img
            src="cid:logo@beeux.mx"
            alt="BeeUX Digital Marketing"
            width="180"
            style="display:block;width:180px;max-width:100%;height:auto;margin:0 auto;"
          />
        </div>

        <h2 style="color:#222222;">
          ¡Bienvenido a BeeUX!
        </h2>

        <p style="color:#555555;line-height:1.6;">
          Gracias por crear tu cuenta en nuestra plataforma.
        </p>

        <p style="color:#555555;line-height:1.6;">
          Confirma tu correo electrónico para activar tu acceso
          y comenzar a disfrutar nuestros servicios.
        </p>

        <div style="text-align:center;margin:32px 0;">
          <a href="${verificationUrl}"
            style="display:inline-block;background:#E9B92E;color:#171717;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">
            Verificar correo electrónico
          </a>
        </div>

        <p style="font-size:14px;color:#666666;">
          Este enlace expira en 24 horas y solo puede
          utilizarse una vez.
        </p>

        <p style="font-size:14px;color:#666666;">
          Si tú no creaste esta cuenta, puedes ignorar
          este mensaje.
        </p>

        <hr style="border:0;border-top:1px solid #eeeeee;margin:24px 0;">

        <p style="font-size:13px;color:#888888;">
          BeeUX Digital Marketing<br/>
          Colaboramos, creamos, convertimos.
        </p>

      </div>
    </div>
  `,
});

module.exports = emailVerificationTemplate;
