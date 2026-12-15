const router = require("express").Router();

const {
  getMyPendingBriefs,
  getBriefByOrder,
  updateBriefByOrder,
} = require("../controllers/briefs");

const auth = require("../middlewares/auth");
const validateObjectId = require("../middlewares/validateObjectId");

router.get("/briefs/me/pending", auth, getMyPendingBriefs);

router.get(
  "/briefs/order/:orderId",
  auth,
  validateObjectId("orderId"),
  getBriefByOrder,
);

router.patch(
  "/briefs/order/:orderId",
  auth,
  validateObjectId("orderId"),
  updateBriefByOrder,
);

module.exports = router;
