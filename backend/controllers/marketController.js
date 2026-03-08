const axios = require("axios");
const { fetchFallbackNews } = require("../utils/rssNews");

const coingeckoClient = axios.create({
  baseURL: process.env.COINGECKO_BASE_URL || "https://api.coingecko.com/api/v3",
  timeout: 12000
});

const SUPPORTED_CURRENCIES = ["usd", "inr", "eur"];
const DEFAULT_USD_BASE_RATES = {
  USD: 1,
  INR: 83.0,
  EUR: 0.92
};

const normalizeCurrency = (currency = "usd") => {
  const normalized = String(currency).toLowerCase().trim();
  return SUPPORTED_CURRENCIES.includes(normalized) ? normalized : "usd";
};

const mapMarketCoin = (coin) => ({
  coinId: coin.id,
  name: coin.name,
  symbol: coin.symbol?.toUpperCase() || "",
  image: coin.image || "",
  currentPrice: coin.current_price ?? null,
  marketCap: coin.market_cap ?? null,
  totalVolume: coin.total_volume ?? null,
  priceChange24h: coin.price_change_percentage_24h ?? null
});

const mapTrendingCoin = (entry) => {
  const item = entry.item || {};
  return {
    coinId: item.id || item.slug || "",
    name: item.name || "",
    symbol: item.symbol?.toUpperCase() || "",
    rank: item.market_cap_rank ?? null,
    thumb: item.thumb || "",
    score: item.score ?? null,
    priceBtc: item.price_btc ?? null
  };
};

const mapNewsItem = (news) => ({
  title: news.title || "",
  source: news.news_site || "CoinGecko",
  url: news.url || "",
  publishedAt: news.published_at || null,
  thumbnail: news.thumb_2x || news.thumb || ""
});

const getExchangeRates = async (req, res) => {
  const base = normalizeCurrency(req.query.base || "usd").toUpperCase();
  const symbolsParam = String(req.query.symbols || "USD,INR,EUR");
  const symbols = [...new Set(symbolsParam.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean))].filter(
    (symbol) => DEFAULT_USD_BASE_RATES[symbol] !== undefined
  );

  const requestedSymbols = symbols.length ? symbols : ["USD", "INR", "EUR"];

  try {
    const toSymbols = requestedSymbols.filter((symbol) => symbol !== base);
    let rates = {};

    if (toSymbols.length) {
      const { data } = await axios.get("https://api.frankfurter.app/latest", {
        params: {
          from: base,
          to: toSymbols.join(",")
        },
        timeout: 10000
      });
      rates = data?.rates || {};
    }

    const normalizedRates = {};
    requestedSymbols.forEach((symbol) => {
      if (symbol === base) {
        normalizedRates[symbol] = 1;
        return;
      }
      const value = Number(rates[symbol]);
      normalizedRates[symbol] = Number.isFinite(value) && value > 0 ? value : null;
    });

    res.json({
      base,
      rates: normalizedRates
    });
  } catch (_error) {
    if (base === "USD") {
      const fallbackRates = {};
      requestedSymbols.forEach((symbol) => {
        fallbackRates[symbol] = DEFAULT_USD_BASE_RATES[symbol] ?? null;
      });

      res.json({
        base,
        rates: fallbackRates,
        fallback: true
      });
      return;
    }

    res.status(502).json({ message: "Unable to fetch exchange rates right now" });
  }
};

const getMarketOverview = async (req, res) => {
  const warnings = [];
  const selectedCurrency = normalizeCurrency(req.query.currency || "usd");
  const selectedCurrencyUpper = selectedCurrency.toUpperCase();

  const [globalResult, trendingResult, marketsResult, newsResult] = await Promise.allSettled([
    coingeckoClient.get("/global"),
    coingeckoClient.get("/search/trending"),
    coingeckoClient.get("/coins/markets", {
      params: {
        vs_currency: selectedCurrency,
        order: "market_cap_desc",
        per_page: 40,
        page: 1,
        sparkline: false,
        price_change_percentage: "24h"
      }
    }),
    coingeckoClient.get("/news")
  ]);

  const globalData = globalResult.status === "fulfilled" ? globalResult.value.data?.data || {} : {};
  const trendingData = trendingResult.status === "fulfilled" ? trendingResult.value.data || {} : {};
  const markets = marketsResult.status === "fulfilled" ? marketsResult.value.data || [] : [];
  const newsData =
    newsResult.status === "fulfilled"
      ? Array.isArray(newsResult.value.data?.data)
        ? newsResult.value.data.data
        : Array.isArray(newsResult.value.data)
          ? newsResult.value.data
          : []
      : [];

  if (globalResult.status === "rejected") {
    warnings.push("Global market metrics are temporarily unavailable.");
  }
  if (trendingResult.status === "rejected") {
    warnings.push("Trending data is temporarily unavailable.");
  }
  if (marketsResult.status === "rejected") {
    warnings.push("Top performer data is temporarily unavailable.");
  }
  if (!markets.length && !Object.keys(globalData).length && !trendingData.coins?.length) {
    res.status(502).json({ message: "Unable to fetch market overview from CoinGecko" });
    return;
  }

  const topPerformers = [...markets]
    .filter((coin) => typeof coin.price_change_percentage_24h === "number")
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 10)
    .map(mapMarketCoin);

  const marketLeaders = [...markets].slice(0, 10).map(mapMarketCoin);

  const trending = Array.isArray(trendingData.coins) ? trendingData.coins.slice(0, 8).map(mapTrendingCoin) : [];

  let news = newsData.slice(0, 8).map(mapNewsItem);
  if (!news.length) {
    const fallbackNews = await fetchFallbackNews(8);
    if (fallbackNews.length) {
      news = fallbackNews;
    } else {
      warnings.push("News feed is temporarily unavailable.");
    }
  }

  res.json({
    metrics: {
      currency: selectedCurrencyUpper,
      totalMarketCap: globalData.total_market_cap?.[selectedCurrency] ?? null,
      totalVolume: globalData.total_volume?.[selectedCurrency] ?? null,
      totalMarketCapUsd: globalData.total_market_cap?.usd ?? null,
      totalVolumeUsd: globalData.total_volume?.usd ?? null,
      btcDominance: globalData.market_cap_percentage?.btc ?? null,
      ethDominance: globalData.market_cap_percentage?.eth ?? null,
      marketCapChange24h: globalData.market_cap_change_percentage_24h_usd ?? null,
      activeCryptocurrencies: globalData.active_cryptocurrencies ?? null,
      markets: globalData.markets ?? null
    },
    trending,
    topPerformers,
    marketLeaders,
    news,
    warnings
  });
};

module.exports = {
  getMarketOverview,
  getExchangeRates
};
