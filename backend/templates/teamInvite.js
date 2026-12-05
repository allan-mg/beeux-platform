const path = require("path");

const teamInviteTemplate = (inviteUrl) => ({
  subject: "BeeUX | Invitación a nuestro equipo",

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

Has recibido una invitación para formar parte de nuestro equipo.

Activa tu cuenta y crea tu contraseña:
${inviteUrl}

Este enlace expira en 7 días.

BeeUX Digital Marketing
Colaboramos, creamos, convertimos.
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
          ¡Bienvenido al equipo BeeUX!
        </h2>

        <p style="color:#555555;line-height:1.6;">
          Has sido invitado a formar parte de nuestro equipo.
        </p>

        <p style="color:#555555;line-height:1.6;">
          Para activar tu cuenta y crear tu contraseña,
          haz clic en el siguiente botón.
        </p>

        <div style="text-align:center;margin:32px 0;">
          <a href="${inviteUrl}"
            style="display:inline-block;background:#E9B92E;color:#171717;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:bold;">
            Aceptar invitación
          </a>
        </div>

        <p style="font-size:14px;color:#666666;">
          Esta invitación expira en 7 días y solo puede
          utilizarse una vez.
        </p>

        <p style="font-size:14px;color:#666666;">
          Si no esperabas esta invitación, puedes ignorar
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

module.exports = teamInviteTemplate;
