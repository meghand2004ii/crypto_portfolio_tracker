const symbolToCoinIdMap = {
  btc: "bitcoin",
  eth: "ethereum",
  usdt: "tether",
  bnb: "binancecoin",
  sol: "solana",
  xrp: "ripple",
  ada: "cardano",
  doge: "dogecoin",
  dot: "polkadot",
  matic: "matic-network",
  ltc: "litecoin",
  trx: "tron",
  avax: "avalanche-2",
  link: "chainlink",
  shib: "shiba-inu",
  atom: "cosmos",
  near: "near",
  uni: "uniswap",
  etc: "ethereum-classic",
  xlm: "stellar"
};

const parseSymbols = (symbolsParam = "") => {
  return symbolsParam
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
};

const symbolToCoinId = (symbol) => symbolToCoinIdMap[symbol] || symbol;

module.exports = {
  parseSymbols,
  symbolToCoinId
};
