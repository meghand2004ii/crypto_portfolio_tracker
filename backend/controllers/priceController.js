const axios = require("axios");
const { parseSymbols, symbolToCoinId } = require("../utils/symbolMap");

const SUPPORTED_CURRENCIES = ["usd", "inr", "eur"];

const normalizeCurrency = (currency = "usd") => {
  const normalized = String(currency).toLowerCase().trim();
  return SUPPORTED_CURRENCIES.includes(normalized) ? normalized : "usd";
};

const getPrices = async (req, res) => {
  const symbols = parseSymbols(req.query.symbols);
  const selectedCurrency = normalizeCurrency(req.query.currency || "usd");

  if (!symbols.length) {
    res.status(400).json({ message: "symbols query parameter is required" });
    return;
  }

  const uniqueSymbols = [...new Set(symbols)];
  const coinIds = uniqueSymbols.map((symbol) => symbolToCoinId(symbol));

  try {
    const baseUrl = process.env.COINGECKO_BASE_URL || "https://api.coingecko.com/api/v3";
    const { data } = await axios.get(`${baseUrl}/simple/price`, {
      params: {
        ids: coinIds.join(","),
        vs_currencies: selectedCurrency
      }
    });

    const prices = {};
    uniqueSymbols.forEach((symbol, index) => {
      const coinId = coinIds[index];
      prices[symbol] = data[coinId]?.[selectedCurrency] ?? null;
    });

    res.json({ currency: selectedCurrency.toUpperCase(), prices });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch prices from CoinGecko" });
  }
};

module.exports = {
  getPrices
};
