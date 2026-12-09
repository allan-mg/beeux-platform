const router = require("express").Router();

const auth = require("../middlewares/auth");

const {
  getContractFile,
  getDeliverableFile,
} = require("../controllers/privateFiles");

router.get("/generated/contracts/:filename", auth, getContractFile);

router.get("/uploads/deliverables/:filename", auth, getDeliverableFile);

module.exports = router;
