const Holding = require("../models/Holding");

const getHoldings = async (req, res) => {
  try {
    const holdings = await Holding.find({ userId: req.user._id }).sort({
      createdAt: -1
    });
    res.json(holdings);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch holdings" });
  }
};

const createHolding = async (req, res) => {
  const { coinId, coinName, symbol, amount, buyPrice, dateBought } = req.body;

  if (!coinId || !coinName || !symbol || amount === undefined || buyPrice === undefined || !dateBought) {
    res.status(400).json({ message: "All holding fields are required" });
    return;
  }

  try {
    const holding = await Holding.create({
      userId: req.user._id,
      coinId: coinId.toLowerCase(),
      coinName,
      symbol: symbol.toUpperCase(),
      amount: Number(amount),
      buyPrice: Number(buyPrice),
      dateBought
    });

    res.status(201).json(holding);
  } catch (error) {
    res.status(500).json({ message: "Failed to create holding" });
  }
};

const updateHolding = async (req, res) => {
  try {
    const holding = await Holding.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!holding) {
      res.status(404).json({ message: "Holding not found" });
      return;
    }

    const { coinId, coinName, symbol, amount, buyPrice, dateBought } = req.body;

    if (coinId !== undefined) holding.coinId = coinId.toLowerCase();
    if (coinName !== undefined) holding.coinName = coinName;
    if (symbol !== undefined) holding.symbol = symbol.toUpperCase();
    if (amount !== undefined) holding.amount = Number(amount);
    if (buyPrice !== undefined) holding.buyPrice = Number(buyPrice);
    if (dateBought !== undefined) holding.dateBought = dateBought;

    const updated = await holding.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update holding" });
  }
};

const deleteHolding = async (req, res) => {
  try {
    const holding = await Holding.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!holding) {
      res.status(404).json({ message: "Holding not found" });
      return;
    }

    await holding.deleteOne();
    res.json({ message: "Holding deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete holding" });
  }
};

module.exports = {
  getHoldings,
  createHolding,
  updateHolding,
  deleteHolding
};
