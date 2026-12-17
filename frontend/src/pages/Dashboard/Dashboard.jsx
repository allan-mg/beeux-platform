import { useContext, useEffect, useState } from "react";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import CurrentUserContext from "../../contexts/CurrentUserContext";

import { getMyContracts } from "../../api/contractsApi";
import { getMyPendingBriefs } from "../../api/briefsApi";
import { getMyProjects } from "../../api/projectsApi";
import { getMyPendingOrders } from "../../api/ordersApi";
import { updateLegalProfile, verifyDemoIdentity } from "../../api/authApi";

import "./Dashboard.css";

function Dashboard() {
  const { currentUser, setCurrentUser } = useContext(CurrentUserContext);

  const [contracts, setContracts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pendingBriefs, setPendingBriefs] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [pendingOrdersError, setPendingOrdersError] = useState("");
  const [briefsError, setBriefsError] = useState("");

  const [isSavingLegalProfile, setIsSavingLegalProfile] = useState(false);
  const [legalProfileMessage, setLegalProfileMessage] = useState("");
  const [legalProfileError, setLegalProfileError] = useState("");
  const [isEditingLegalProfile, setIsEditingLegalProfile] = useState(false);

  const [isVerifyingDemo, setIsVerifyingDemo] = useState(false);

  const [demoVerificationError, setDemoVerificationError] = useState("");

  const isDemoMode = import.meta.env.VITE_DEMO_MODE === "true";

  const [legalProfile, setLegalProfile] = useState(() => ({
    entityType: currentUser?.legalProfile?.entityType || "individual",
    legalName: currentUser?.legalProfile?.legalName || "",
    taxId: currentUser?.legalProfile?.taxId || "",
    phone: currentUser?.legalProfile?.phone || "",
    representativeName: currentUser?.legalProfile?.representativeName || "",

    address: {
      street: currentUser?.legalProfile?.address?.street || "",
      exteriorNumber: currentUser?.legalProfile?.address?.exteriorNumber || "",
      interiorNumber: currentUser?.legalProfile?.address?.interiorNumber || "",
      neighborhood: currentUser?.legalProfile?.address?.neighborhood || "",
      city: currentUser?.legalProfile?.address?.city || "",
      state: currentUser?.legalProfile?.address?.state || "",
      postalCode: currentUser?.legalProfile?.address?.postalCode || "",
      country: currentUser?.legalProfile?.address?.country || "",
    },
  }));

  useEffect(() => {
    const token = localStorage.getItem("jwt");

    if (!token) {
      return;
    }

    getMyPendingOrders(token)
      .then((data) => {
        setPendingOrders(data);
        setPendingOrdersError("");
      })
      .catch((error) => {
        setPendingOrdersError(
          error.message || "No se pudieron cargar los pagos pendientes.",
        );
      });

    getMyPendingBriefs(token)
      .then((data) => {
        setPendingBriefs(data);
        setBriefsError("");
      })
      .catch((error) => {
        setBriefsError(
          error.message ||
            (typeof error === "string"
              ? error
              : "No se pudieron cargar los briefs."),
        );
      });

    getMyContracts(token)
      .then((data) => {
        setContracts(data);
      })
      .catch((error) => {
        console.error("Error loading contracts:", error);
      });

    getMyProjects(token)
      .then((data) => {
        setProjects(data);
      })
      .catch((error) => {
        console.error("Error loading projects:", error);
      });
  }, []);

  const pendingContracts = contracts.filter((contract) =>
    ["awaiting_legal_data", "awaiting_verification", "ready_to_sign"].includes(
      contract.status,
    ),
  );

  const activeProjects = projects.filter(
    (project) =>
      project.status !== "delivered" && project.status !== "cancelled",
  );

  const verificationStatus =
    currentUser?.identityVerification?.status || "unverified";

  const verificationLabels = {
    unverified: "Sin verificar",
    pending: "Verificación pendiente",
    verified: "Verificado",
    rejected: "Verificación rechazada",
  };

  const hasSavedLegalProfile = Boolean(
    currentUser?.legalProfile?.legalName &&
    currentUser?.legalProfile?.taxId &&
    currentUser?.legalProfile?.phone,
  );

  const legalAddress = currentUser?.legalProfile?.address;

  const formattedLegalAddress = [
    legalAddress?.street,
    legalAddress?.exteriorNumber,
    legalAddress?.interiorNumber ? `Int. ${legalAddress.interiorNumber}` : "",
    legalAddress?.neighborhood,
    legalAddress?.city,
    legalAddress?.state,
    legalAddress?.postalCode ? `C.P. ${legalAddress.postalCode}` : "",
    legalAddress?.country,
  ]
    .filter(Boolean)
    .join(", ");

  const handleLegalProfileChange = (event) => {
    const { name, value } = event.target;

    setLegalProfile((currentProfile) => ({
      ...currentProfile,
      [name]: value,
    }));
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setLegalProfile((currentProfile) => ({
      ...currentProfile,

      address: {
        ...currentProfile.address,
        [name]: value,
      },
    }));
  };

  const handleLegalProfileSubmit = (event) => {
    event.preventDefault();

    const token = localStorage.getItem("jwt");

    if (!token) {
      setLegalProfileError("No se encontró una sesión activa.");
      return;
    }

    setIsSavingLegalProfile(true);
    setLegalProfileMessage("");
    setLegalProfileError("");

    updateLegalProfile({
      token,
      legalProfile,
    })
      .then((updatedUser) => {
        setCurrentUser(updatedUser);

        setLegalProfile({
          entityType: updatedUser?.legalProfile?.entityType || "individual",
          legalName: updatedUser?.legalProfile?.legalName || "",
          taxId: updatedUser?.legalProfile?.taxId || "",
          phone: updatedUser?.legalProfile?.phone || "",
          representativeName:
            updatedUser?.legalProfile?.representativeName || "",
          address: {
            street: updatedUser?.legalProfile?.address?.street || "",
            exteriorNumber:
              updatedUser?.legalProfile?.address?.exteriorNumber || "",
            interiorNumber:
              updatedUser?.legalProfile?.address?.interiorNumber || "",
            neighborhood:
              updatedUser?.legalProfile?.address?.neighborhood || "",
            city: updatedUser?.legalProfile?.address?.city || "",
            state: updatedUser?.legalProfile?.address?.state || "",
            postalCode: updatedUser?.legalProfile?.address?.postalCode || "",
            country: updatedUser?.legalProfile?.address?.country || "",
          },
        });

        setIsEditingLegalProfile(false);
        setLegalProfileMessage("Tus datos legales se guardaron correctamente.");
      })
      .catch((error) => {
        setLegalProfileError(error);
      })
      .finally(() => {
        setIsSavingLegalProfile(false);
      });
  };

  const handleDemoVerification = async () => {
    const token = localStorage.getItem("jwt");

    if (!token) {
      setDemoVerificationError("No se encontró una sesión activa.");
      return;
    }

    setIsVerifyingDemo(true);
    setDemoVerificationError("");
    setLegalProfileMessage("");

    try {
      const data = await verifyDemoIdentity(token);

      const updatedContracts = await getMyContracts(token);

      setCurrentUser(data.user);
      setContracts(updatedContracts);

      setLegalProfileMessage(
        "Verificación simulada completada. Ya puedes continuar con tu contrato.",
      );
    } catch (error) {
      setDemoVerificationError(
        error.message ||
          String(error) ||
          "No se pudo completar la verificación.",
      );
    } finally {
      setIsVerifyingDemo(false);
    }
  };

  return (
    <>
      <Header />

      <main className="dashboard">
        <div className="dashboard__container">
          <span className="dashboard__eyebrow">Panel BeeUX</span>

          <h1 className="dashboard__title">
            Hola, {currentUser?.name || "cliente"}
          </h1>

          <p className="dashboard__description">
            Aquí podrás consultar tus proyectos, pagos, archivos, contratos,
            reuniones y próximos pasos.
          </p>

          <div className="dashboard__grid">
            <article className="dashboard__card">
              <span>Proyectos activos</span>
              <strong>{activeProjects.length}</strong>
            </article>

            <article className="dashboard__card">
              <span>Contratos pendientes</span>
              <strong>{pendingContracts.length}</strong>
            </article>

            <article className="dashboard__card">
              <span>Próximas reuniones</span>
              <strong>0</strong>
            </article>
          </div>

          {pendingOrdersError && <p role="alert">{pendingOrdersError}</p>}

          {pendingOrders.length > 0 && (
            <section className="dashboard__contracts">
              <div className="dashboard__section-header">
                <div>
                  <span className="dashboard__section-eyebrow">Pagos</span>

                  <h2 className="dashboard__section-title">
                    Contrataciones pendientes de confirmación
                  </h2>
                </div>
              </div>

              <div className="dashboard__contracts-list">
                {pendingOrders.map((order) => (
                  <article className="dashboard__contract" key={order._id}>
                    <div>
                      <h3 className="dashboard__contract-title">
                        {order.serviceName}
                      </h3>

                      <p className="dashboard__contract-status">
                        Estado:{" "}
                        {order.status === "paid"
                          ? "Pago confirmado, contrato pendiente"
                          : "Pago sin confirmar"}
                      </p>

                      <p className="dashboard__contract-status">
                        Importe:{" "}
                        {new Intl.NumberFormat("es-MX", {
                          style: "currency",
                          currency: order.currency,
                          currencyDisplay: "code",
                        }).format(order.amount)}
                      </p>
                    </div>

                    <div className="dashboard__contract-meta">
                      <span>
                        Creado:{" "}
                        {new Date(order.createdAt).toLocaleDateString("es-MX")}
                      </span>

                      <button
                        type="button"
                        className="dashboard__contract-button"
                        onClick={() => {
                          window.location.href = `/checkout/success?orderId=${order._id}`;
                        }}
                      >
                        {order.status === "paid"
                          ? "Recuperar contrato"
                          : "Comprobar pago"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {pendingContracts.length > 0 && (
            <section className="dashboard__contracts">
              <div className="dashboard__section-header">
                <div>
                  <span className="dashboard__section-eyebrow">Contratos</span>

                  <h2 className="dashboard__section-title">
                    Pendientes por completar
                  </h2>
                </div>
              </div>

              <div className="dashboard__contracts-list">
                {pendingContracts.map((contract) => (
                  <article className="dashboard__contract" key={contract._id}>
                    <div>
                      <h3 className="dashboard__contract-title">
                        {contract.serviceName}
                      </h3>

                      <p className="dashboard__contract-status">
                        Estado: {contract.status}
                      </p>
                    </div>

                    <div className="dashboard__contract-meta">
                      <span>
                        Creado:{" "}
                        {new Date(contract.createdAt).toLocaleDateString(
                          "es-MX",
                        )}
                      </span>

                      <button
                        className="dashboard__contract-button"
                        type="button"
                        onClick={() => {
                          window.location.href = `/contracts/${contract.order}`;
                        }}
                      >
                        Ver contrato
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {briefsError && (
            <p className="dashboard__form-message dashboard__form-message--error">
              {briefsError}
            </p>
          )}

          {pendingBriefs.length > 0 && (
            <section className="dashboard__contracts">
              <div className="dashboard__section-header">
                <div>
                  <span className="dashboard__section-eyebrow">Onboarding</span>

                  <h2 className="dashboard__section-title">
                    Briefs pendientes
                  </h2>

                  <p className="dashboard__description">
                    Completa la información de tu negocio para que podamos
                    comenzar a trabajar en tu servicio.
                  </p>
                </div>
              </div>

              <div className="dashboard__contracts-list">
                {pendingBriefs.map((brief) => (
                  <article className="dashboard__contract" key={brief._id}>
                    <div>
                      <h3 className="dashboard__contract-title">
                        {brief.serviceName}
                      </h3>

                      <p className="dashboard__contract-status">
                        Estado:{" "}
                        {brief.status === "in_progress"
                          ? "En progreso"
                          : "Pendiente"}
                      </p>
                    </div>

                    <div className="dashboard__contract-meta">
                      <button
                        className="dashboard__contract-button"
                        type="button"
                        onClick={() => {
                          window.location.href = `/briefs/${brief.order}`;
                        }}
                      >
                        Completar brief
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeProjects.length > 0 && (
            <section className="dashboard__contracts">
              <div className="dashboard__section-header">
                <div>
                  <span className="dashboard__section-eyebrow">Proyectos</span>

                  <h2 className="dashboard__section-title">
                    Proyectos activos
                  </h2>
                </div>
              </div>

              <div className="dashboard__contracts-list">
                {activeProjects.map((project) => (
                  <article className="dashboard__contract" key={project._id}>
                    <div>
                      <h3 className="dashboard__contract-title">
                        {project.serviceName}
                      </h3>

                      <p className="dashboard__contract-status">
                        Estado: {project.status}
                      </p>
                    </div>

                    <div className="dashboard__contract-meta">
                      <span>Progreso: {project.progress}%</span>

                      <span>
                        Creado:{" "}
                        {new Date(project.createdAt).toLocaleDateString(
                          "es-MX",
                        )}
                      </span>

                      <button
                        className="dashboard__contract-button"
                        type="button"
                        onClick={() => {
                          window.location.href = `/projects/${project._id}`;
                        }}
                      >
                        Ver proyecto
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section className="dashboard__legal">
            <div className="dashboard__section-header dashboard__section-header--legal">
              <div>
                <span className="dashboard__section-eyebrow">Identidad</span>

                <h2 className="dashboard__section-title">Datos legales</h2>

                <p className="dashboard__section-description">
                  Estos datos se utilizarán para preparar tus contratos y
                  documentos relacionados con los servicios de BeeUX.
                </p>
              </div>

              <div
                className={`dashboard__verification dashboard__verification--${verificationStatus}`}
              >
                {verificationStatus === "verified" &&
                currentUser?.identityVerification?.provider === "demo"
                  ? "Verificado (DEMO)"
                  : verificationLabels[verificationStatus]}
              </div>
            </div>

            {hasSavedLegalProfile && !isEditingLegalProfile ? (
              <div className="dashboard__legal-summary">
                <div className="dashboard__legal-summary-grid">
                  <div className="dashboard__legal-summary-item">
                    <span>Tipo de cliente</span>
                    <strong>
                      {currentUser.legalProfile.entityType === "business"
                        ? "Empresa / persona moral"
                        : "Persona física"}
                    </strong>
                  </div>

                  <div className="dashboard__legal-summary-item">
                    <span>
                      {currentUser.legalProfile.entityType === "business"
                        ? "Razón social"
                        : "Nombre legal"}
                    </span>
                    <strong>{currentUser.legalProfile.legalName}</strong>
                  </div>

                  <div className="dashboard__legal-summary-item">
                    <span>RFC / identificador fiscal</span>
                    <strong>{currentUser.legalProfile.taxId}</strong>
                  </div>

                  <div className="dashboard__legal-summary-item">
                    <span>Teléfono</span>
                    <strong>{currentUser.legalProfile.phone}</strong>
                  </div>

                  {currentUser.legalProfile.entityType === "business" &&
                    currentUser.legalProfile.representativeName && (
                      <div className="dashboard__legal-summary-item">
                        <span>Representante legal</span>
                        <strong>
                          {currentUser.legalProfile.representativeName}
                        </strong>
                      </div>
                    )}

                  <div className="dashboard__legal-summary-item dashboard__legal-summary-item--full">
                    <span>Domicilio legal</span>
                    <strong>
                      {formattedLegalAddress || "Domicilio no disponible"}
                    </strong>
                  </div>
                </div>

                <div className="dashboard__legal-summary-actions">
                  <button
                    className="dashboard__edit-legal-button"
                    type="button"
                    onClick={() => {
                      setLegalProfileMessage("");
                      setLegalProfileError("");
                      setIsEditingLegalProfile(true);
                    }}
                  >
                    Editar datos
                  </button>
                </div>

                {verificationStatus !== "verified" && (
                  <div className="dashboard__verification-note">
                    <strong>Verificación de identidad</strong>

                    <p>
                      Tus datos están guardados, pero la verificación de
                      identidad o empresa todavía puede estar pendiente.
                    </p>

                    {isDemoMode && (
                      <>
                        <p>
                          Estás utilizando un entorno de demostración. No se
                          realizará una verificación de identidad real.
                        </p>

                        <button
                          className="dashboard__edit-legal-button"
                          type="button"
                          onClick={handleDemoVerification}
                          disabled={isVerifyingDemo}
                        >
                          {isVerifyingDemo
                            ? "Verificando..."
                            : "Simular verificación de identidad"}
                        </button>
                      </>
                    )}

                    {demoVerificationError && (
                      <p className="dashboard__form-message dashboard__form-message--error">
                        {demoVerificationError}
                      </p>
                    )}
                  </div>
                )}

                {legalProfileMessage && (
                  <p className="dashboard__form-message dashboard__form-message--success">
                    {legalProfileMessage}
                  </p>
                )}
              </div>
            ) : (
              <form
                className="dashboard__legal-form"
                onSubmit={handleLegalProfileSubmit}
              >
                <div className="dashboard__form-grid">
                  <label className="dashboard__field">
                    <span>Tipo de cliente</span>

                    <select
                      name="entityType"
                      value={legalProfile.entityType}
                      onChange={handleLegalProfileChange}
                    >
                      <option value="individual">Persona física</option>

                      <option value="business">Empresa / persona moral</option>
                    </select>
                  </label>

                  <label className="dashboard__field">
                    <span>
                      {legalProfile.entityType === "business"
                        ? "Razón social"
                        : "Nombre legal completo"}
                    </span>

                    <input
                      type="text"
                      name="legalName"
                      value={legalProfile.legalName}
                      onChange={handleLegalProfileChange}
                      placeholder={
                        legalProfile.entityType === "business"
                          ? "Nombre legal de la empresa"
                          : "Nombre completo"
                      }
                      required
                    />
                  </label>

                  <label className="dashboard__field">
                    <span>RFC / identificador fiscal</span>

                    <input
                      type="text"
                      name="taxId"
                      value={legalProfile.taxId}
                      onChange={handleLegalProfileChange}
                      placeholder="RFC o identificador fiscal"
                      required
                    />
                  </label>

                  <label className="dashboard__field">
                    <span>Teléfono</span>

                    <input
                      type="tel"
                      name="phone"
                      value={legalProfile.phone}
                      onChange={handleLegalProfileChange}
                      placeholder="Número de teléfono"
                      required
                    />
                  </label>

                  {legalProfile.entityType === "business" && (
                    <label className="dashboard__field dashboard__field--full">
                      <span>Representante legal</span>

                      <input
                        type="text"
                        name="representativeName"
                        value={legalProfile.representativeName}
                        onChange={handleLegalProfileChange}
                        placeholder="Nombre del representante legal"
                        required
                      />
                    </label>
                  )}
                </div>

                <div className="dashboard__address">
                  <h3 className="dashboard__form-title">Domicilio legal</h3>

                  <div className="dashboard__form-grid">
                    <label className="dashboard__field">
                      <span>Calle</span>

                      <input
                        type="text"
                        name="street"
                        value={legalProfile.address.street}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>Número exterior</span>

                      <input
                        type="text"
                        name="exteriorNumber"
                        value={legalProfile.address.exteriorNumber}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>Número interior</span>

                      <input
                        type="text"
                        name="interiorNumber"
                        value={legalProfile.address.interiorNumber}
                        onChange={handleAddressChange}
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>Colonia</span>

                      <input
                        type="text"
                        name="neighborhood"
                        value={legalProfile.address.neighborhood}
                        onChange={handleAddressChange}
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>Ciudad</span>

                      <input
                        type="text"
                        name="city"
                        value={legalProfile.address.city}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>Estado</span>

                      <input
                        type="text"
                        name="state"
                        value={legalProfile.address.state}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>Código postal</span>

                      <input
                        type="text"
                        name="postalCode"
                        value={legalProfile.address.postalCode}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>

                    <label className="dashboard__field">
                      <span>País</span>

                      <input
                        type="text"
                        name="country"
                        value={legalProfile.address.country}
                        onChange={handleAddressChange}
                        required
                      />
                    </label>
                  </div>
                </div>

                <div className="dashboard__verification-note">
                  <strong>Verificación de identidad</strong>

                  <p>
                    Guardar estos datos no significa que hayan sido verificados.
                    Más adelante BeeUX solicitará la documentación necesaria
                    para confirmar la identidad o la empresa antes de habilitar
                    la firma definitiva del contrato.
                  </p>
                </div>

                {legalProfileMessage && (
                  <p className="dashboard__form-message dashboard__form-message--success">
                    {legalProfileMessage}
                  </p>
                )}

                {legalProfileError && (
                  <p className="dashboard__form-message dashboard__form-message--error">
                    {legalProfileError}
                  </p>
                )}

                {hasSavedLegalProfile && (
                  <button
                    className="dashboard__cancel-edit-button"
                    type="button"
                    onClick={() => {
                      setLegalProfile({
                        entityType:
                          currentUser?.legalProfile?.entityType || "individual",
                        legalName: currentUser?.legalProfile?.legalName || "",
                        taxId: currentUser?.legalProfile?.taxId || "",
                        phone: currentUser?.legalProfile?.phone || "",
                        representativeName:
                          currentUser?.legalProfile?.representativeName || "",
                        address: {
                          street:
                            currentUser?.legalProfile?.address?.street || "",
                          exteriorNumber:
                            currentUser?.legalProfile?.address
                              ?.exteriorNumber || "",
                          interiorNumber:
                            currentUser?.legalProfile?.address
                              ?.interiorNumber || "",
                          neighborhood:
                            currentUser?.legalProfile?.address?.neighborhood ||
                            "",
                          city: currentUser?.legalProfile?.address?.city || "",
                          state:
                            currentUser?.legalProfile?.address?.state || "",
                          postalCode:
                            currentUser?.legalProfile?.address?.postalCode ||
                            "",
                          country:
                            currentUser?.legalProfile?.address?.country || "",
                        },
                      });

                      setLegalProfileMessage("");
                      setLegalProfileError("");
                      setIsEditingLegalProfile(false);
                    }}
                  >
                    Cancelar
                  </button>
                )}

                <button
                  className="dashboard__save-button"
                  type="submit"
                  disabled={isSavingLegalProfile}
                >
                  {isSavingLegalProfile
                    ? "Guardando..."
                    : "Guardar datos legales"}
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Dashboard;
