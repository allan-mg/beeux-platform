import { useState } from "react";
import { Link } from "react-router-dom";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import { requestAdminPasswordReset } from "../../api/authApi";

import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [developmentLink, setDevelopmentLink] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");
    setDevelopmentLink("");

    requestAdminPasswordReset({ email })
      .then((data) => {
        setSuccessMessage(
          "Si el correo corresponde a una cuenta administrativa activa, se creó una solicitud de restablecimiento.",
        );

        if (data.development?.token) {
          setDevelopmentLink(
            `${window.location.origin}/password-reset/${data.development.token}`,
          );
        }
      })
      .catch((error) => {
        setErrorMessage(
          error.message || error || "No se pudo procesar la solicitud.",
        );
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleCopyDevelopmentLink = () => {
    navigator.clipboard.writeText(developmentLink).catch(() => {});
  };

  return (
    <>
      <Header />

      <main className="forgot-password">
        <div className="forgot-password__card">
          <span className="forgot-password__eyebrow">Seguridad BeeUX</span>
          <h1>Recupera tu contraseña</h1>
          <p>
            Por ahora este flujo está habilitado para cuentas administrativas.
            Ingresa el correo asociado a tu cuenta.
          </p>

          <form className="forgot-password__form" onSubmit={handleSubmit}>
            <label>
              <span>Correo electrónico</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </label>

            {errorMessage && (
              <p className="forgot-password__message forgot-password__message--error">
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <p className="forgot-password__message forgot-password__message--success">
                {successMessage}
              </p>
            )}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Procesando..." : "Restablecer contraseña"}
            </button>
          </form>

          {developmentLink && (
            <div className="forgot-password__development">
              <strong>Enlace de desarrollo</strong>
              <p>
                Mientras conectamos el envío por correo, usa este enlace para
                probar el flujo completo. Expira en 1 hora.
              </p>
              <div className="forgot-password__development-actions">
                <a href={developmentLink}>Abrir enlace</a>
                <button type="button" onClick={handleCopyDevelopmentLink}>
                  Copiar enlace
                </button>
              </div>
            </div>
          )}

          <Link className="forgot-password__back" to="/login">
            Volver a iniciar sesión
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ForgotPassword;
