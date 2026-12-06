import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";

import { verifyEmail } from "../../api/authApi";

import "../Login/Login.css";

function VerifyEmail() {
  const { token } = useParams();

  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleVerify = () => {
    setIsLoading(true);
    setErrorMessage("");

    verifyEmail({ token })
      .then(() => {
        setIsVerified(true);
      })
      .catch((error) => {
        setErrorMessage(
          error.message || error || "No se pudo verificar el correo.",
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <>
      <Header />

      <main className="login">
        <div className="login__container">
          <span className="login__eyebrow">Seguridad BeeUX</span>

          <h1 className="login__title">
            {isVerified
              ? "¡Correo verificado!"
              : "Verifica tu correo electrónico"}
          </h1>

          <p className="login__description">
            {isVerified
              ? "Tu cuenta ha sido verificada correctamente. Ya puedes iniciar sesión."
              : "Confirma tu correo electrónico para activar tu cuenta BeeUX."}
          </p>

          {errorMessage && (
            <p className="login__message login__message_type_error">
              {errorMessage}
            </p>
          )}

          {!isVerified && (
            <button
              className="login__button"
              type="button"
              onClick={handleVerify}
              disabled={isLoading}
            >
              {isLoading ? "Verificando..." : "Verificar correo"}
            </button>
          )}

          <div className="login__forgot-row">
            <Link className="login__forgot-link" to="/login">
              Ir a iniciar sesión
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default VerifyEmail;
