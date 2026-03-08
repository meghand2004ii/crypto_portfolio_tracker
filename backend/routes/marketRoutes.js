const express = require("express");
const { getMarketOverview, getExchangeRates } = require("../controllers/marketController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/exchange-rates", getExchangeRates);
router.use(protect);
router.get("/overview", getMarketOverview);

module.exports = router;
