const express = require("express");
const {
  getHoldings,
  createHolding,
  updateHolding,
  deleteHolding
} = require("../controllers/holdingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getHoldings);
router.post("/", createHolding);
router.put("/:id", updateHolding);
router.delete("/:id", deleteHolding);

module.exports = router;
