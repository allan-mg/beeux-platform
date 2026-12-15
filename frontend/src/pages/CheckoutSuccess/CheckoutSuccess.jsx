import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";

import { confirmOrderPayment } from "../../api/ordersApi";

import "./CheckoutSuccess.css";

function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [paymentStatus, setPaymentStatus] = useState("checking");

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    const verifyPayment = async () => {
      try {
        const token = localStorage.getItem("jwt");

        if (!token) {
          throw new Error("Inicia sesión para verificar tu pago.");
        }

        if (!orderId) {
          throw new Error("No se encontró el identificador de la orden.");
        }

        const result = await confirmOrderPayment({
          token,
          orderId,
        });

        if (!isActive) {
          return;
        }

        if (result.status !== "paid" || !result.contractId) {
          throw new Error("La contratación todavía no está confirmada.");
        }

        setPaymentStatus("paid");
        setErrorMessage("");
      } catch (error) {
        if (isActive) {
          setPaymentStatus("pending");
          setErrorMessage(error.message || "No se pudo verificar el pago.");
        }
      }
    };

    verifyPayment();

    return () => {
      isActive = false;
    };
  }, [orderId]);

  const isPaid = paymentStatus === "paid";
  const isChecking = paymentStatus === "checking";

  return (
    <>
      <Header />

      <main className="checkout-success">
        <div className="checkout-success__container">
          <span className="checkout-success__icon">
            {isPaid ? "✓" : isChecking ? "…" : "!"}
          </span>

          <span className="checkout-success__eyebrow">
            {isPaid
              ? "Pago confirmado"
              : isChecking
                ? "Verificando pago"
                : "Confirmación pendiente"}
          </span>

          <h1 className="checkout-success__title">
            {isPaid
              ? "¡Gracias por confiar en BeeUX!"
              : isChecking
                ? "Estamos verificando tu pago"
                : "Tu pago está por confirmar"}
          </h1>

          <p className="checkout-success__description">
            {isPaid
              ? "Tu pago fue confirmado correctamente y tu contrato está disponible."
              : isChecking
                ? "Estamos comprobando tu transacción con Stripe."
                : "No realices otro pago. Puedes intentar verificar nuevamente tu contratación."}
          </p>

          {errorMessage && (
            <p className="checkout-success__description">{errorMessage}</p>
          )}

          {orderId && (
            <p className="checkout-success__order">Orden: {orderId}</p>
          )}

          {!isChecking && (
            <div className="checkout-success__actions">
              {isPaid ? (
                <Link
                  className="checkout-success__button"
                  to={`/contracts/${orderId}`}
                >
                  Ver mi contrato
                </Link>
              ) : (
                <button
                  className="checkout-success__button"
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Verificar nuevamente
                </button>
              )}

              <Link
                className="checkout-success__button checkout-success__button--secondary"
                to="/dashboard"
              >
                Ir a mi panel
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default CheckoutSuccess;
