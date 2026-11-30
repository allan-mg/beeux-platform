const path = require("path");

const passwordResetTemplate = (resetUrl) => ({
  subject: "BeeUX | Restablece tu contraseña",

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
Recibimos una solicitud para restablecer tu contraseña.

Abre el siguiente enlace:
${resetUrl}

Este enlace expira en 1 hora.

Si no solicitaste este cambio, ignora este mensaje.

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
          Restablece tu contraseña
        </h2>

        <p style="color:#555555;line-height:1.6;">
          Recibimos una solicitud para restablecer
          la contraseña de tu cuenta BeeUX.
        </p>

        <p style="color:#555555;line-height:1.6;">
          Haz clic en el siguiente botón para crear
          una nueva contraseña.
        </p>

        <div style="text-align:center;margin:32px 0;">
          <a href="${resetUrl}"
            style="display:inline-block;background:#E9B92E;color:#171717;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">
            Restablecer contraseña
          </a>
        </div>

        <p style="font-size:14px;color:#666666;">
          Este enlace expira en 1 hora y solo puede
          utilizarse una vez.
        </p>

        <p style="font-size:14px;color:#666666;">
          Si no solicitaste este cambio, puedes
          ignorar este mensaje.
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

module.exports = passwordResetTemplate;
