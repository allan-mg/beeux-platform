import { API_BASE_URL } from "../config/api";

export const downloadPrivateFile = async (fileUrl) => {
  const token = localStorage.getItem("jwt");

  if (!token) {
    throw new Error("No se encontró una sesión activa.");
  }

  if (
    typeof fileUrl !== "string" ||
    !/^\/(generated\/contracts|uploads\/deliverables)\/[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(
      fileUrl,
    )
  ) {
    throw new Error("Ruta de archivo no válida.");
  }

  const response = await fetch(`${API_BASE_URL}${fileUrl}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    redirect: "error",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    throw new Error(data.message || "No se pudo descargar el archivo.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = fileUrl.split("/").pop();

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
};

export const handleDeliverableClick = async (event, deliverable, onError) => {
  event.preventDefault();

  try {
    if (deliverable.type === "file") {
      await downloadPrivateFile(deliverable.url);
      return;
    }

    const externalUrl = new URL(deliverable.url);

    if (!["https:", "http:"].includes(externalUrl.protocol)) {
      throw new Error("El enlace del entregable no es válido.");
    }

    window.open(externalUrl.href, "_blank", "noopener,noreferrer");
  } catch (error) {
    onError(error.message || "No se pudo abrir el entregable.");
  }
};
