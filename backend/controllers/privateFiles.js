const path = require("path");

const Contract = require("../models/contract");
const TaskDeliverable = require("../models/taskDeliverable");
const Task = require("../models/task");
const Project = require("../models/project");

const contractsDirectory = path.join(__dirname, "../generated/contracts");

const deliverablesDirectory = path.join(__dirname, "../uploads/deliverables");

const sendPrivateFile = (res, next, directory, filename) => {
  res.set({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });

  return res.download(path.join(directory, filename), filename, (error) => {
    if (error) {
      next(error);
    }
  });
};

const getContractFile = async (req, res, next) => {
  try {
    const { filename } = req.params;

    if (!/^(signed-)?contract-[a-f0-9]{24}\.pdf$/i.test(filename)) {
      return res.status(404).send({
        message: "Documento no encontrado.",
      });
    }

    const fileUrl = `/generated/contracts/${filename}`;

    const contract = await Contract.findOne({
      $or: [{ contractUrl: fileUrl }, { signedContractUrl: fileUrl }],
    });

    if (!contract) {
      return res.status(404).send({
        message: "Documento no encontrado.",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isOwner =
      req.user.role === "client" &&
      String(contract.user) === String(req.user._id);

    if (!isAdmin && !isOwner) {
      return res.status(404).send({
        message: "Documento no encontrado.",
      });
    }

    return sendPrivateFile(res, next, contractsDirectory, filename);
  } catch (error) {
    next(error);
  }
};

const getDeliverableFile = async (req, res, next) => {
  try {
    const { filename } = req.params;

    if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/.test(filename)) {
      return res.status(404).send({
        message: "Archivo no encontrado.",
      });
    }

    const fileUrl = `/uploads/deliverables/${filename}`;

    const deliverable = await TaskDeliverable.findOne({
      url: fileUrl,
      type: "file",
    });

    if (!deliverable) {
      return res.status(404).send({
        message: "Archivo no encontrado.",
      });
    }

    const isAdmin = req.user.role === "admin";

    let isAuthorized = isAdmin;

    if (req.user.role === "employee") {
      const task = await Task.findOne({
        _id: deliverable.task,
        project: deliverable.project,
        assignedTo: req.user._id,
      });

      isAuthorized = Boolean(task);
    }

    if (req.user.role === "client") {
      const project = await Project.findOne({
        _id: deliverable.project,
        user: req.user._id,
      });

      isAuthorized =
        Boolean(project) &&
        deliverable.status === "approved" &&
        deliverable.clientVisible === true;
    }

    if (!isAuthorized) {
      return res.status(404).send({
        message: "Archivo no encontrado.",
      });
    }

    return sendPrivateFile(res, next, deliverablesDirectory, filename);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContractFile,
  getDeliverableFile,
};
