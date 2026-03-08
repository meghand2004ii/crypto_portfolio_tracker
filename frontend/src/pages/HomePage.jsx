import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMarketOverview } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency, formatPercent } from "../utils/formatters";

const formatCompactCurrency = (value, currency = "USD") => {
  if (typeof value !== "number") return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: String(currency || "USD").toUpperCase(),
    notation: "compact",
    maximumFractionDigits: 2
  }).format(value);
};

const formatCompactNumber = (value) => {
  if (typeof value !== "number") return "N/A";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2
  }).format(value);
};

const HomePage = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { token, logout } = useAuth();
  const { currency } = useCurrency();
  const navigate = useNavigate();
  const selectedCurrencyCode = String(currency || "USD").toUpperCase();
  const selectedCurrencyParam = selectedCurrencyCode.toLowerCase();

  const loadOverview = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getMarketOverview(token, selectedCurrencyParam);
      setOverview(data);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        logout();
        navigate("/login");
        return;
      }
      setError(err.response?.data?.message || "Unable to load market overview");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [token, selectedCurrencyParam]);

  useEffect(() => {
    const autoRefreshEnabled = (localStorage.getItem("pref_auto_refresh") || "true") === "true";
    if (!autoRefreshEnabled) return undefined;

    const intervalId = window.setInterval(() => {
      loadOverview();
    }, 60000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [token, selectedCurrencyParam]);

  const warnings = overview?.warnings || [];
  const metrics = overview?.metrics || {};
  const topPerformers = overview?.topPerformers || [];
  const leaders = overview?.marketLeaders || [];
  const trending = overview?.trending || [];
  const news = overview?.news || [];
  const metricsCurrency = String(metrics.currency || selectedCurrencyCode).toUpperCase();

  const bestPerformer = useMemo(() => {
    if (!topPerformers.length) return null;
    return topPerformers[0];
  }, [topPerformers]);

  if (loading) {
    return (
      <div className="page home-page">
        <div className="loading-shell card">
          <div className="loader" />
          <p>Loading market highlights and trending assets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page home-page">
      <section className="card home-hero">
        <div>
          <p className="eyebrow">Home</p>
          <h2 className="section-title">Market Pulse</h2>
          <p className="hero-subtitle">Shared market snapshot with live trends, movers, and crypto headlines.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={loadOverview}>
          Refresh
        </button>
      </section>

      {error && <p className="error-banner">{error}</p>}

      {warnings.map((warning) => (
        <p className="warn-banner" key={warning}>
          {warning}
        </p>
      ))}

      <section className="home-metrics">
        <article className="summary-item">
          <span className="summary-label">Total Crypto Market Cap</span>
          <strong className="summary-value">
            {formatCompactCurrency(metrics.totalMarketCap ?? metrics.totalMarketCapUsd, metricsCurrency)}
          </strong>
        </article>
        <article className="summary-item">
          <span className="summary-label">24H Volume</span>
          <strong className="summary-value">
            {formatCompactCurrency(metrics.totalVolume ?? metrics.totalVolumeUsd, metricsCurrency)}
          </strong>
        </article>
        <article className="summary-item">
          <span className="summary-label">BTC Dominance</span>
          <strong className="summary-value">{formatPercent(metrics.btcDominance || 0)}</strong>
        </article>
        <article className="summary-item">
          <span className="summary-label">Active Cryptos</span>
          <strong className="summary-value">{formatCompactNumber(metrics.activeCryptocurrencies)}</strong>
        </article>
      </section>

      <section className="home-grid">
        <article className="card">
          <div className="holdings-header">
            <h3 className="section-title">Trending</h3>
            <span className="holdings-count">{trending.length} coins</span>
          </div>
          {trending.length ? (
            <ul className="simple-list">
              {trending.map((coin) => (
                <li key={`${coin.coinId}-${coin.symbol}`}>
                  <div>
                    <strong>{coin.name}</strong>
                    <p>{coin.symbol}</p>
                  </div>
                  <span>Rank #{coin.rank || "N/A"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">Trending data unavailable right now.</p>
          )}
        </article>

        <article className="card">
          <div className="holdings-header">
            <h3 className="section-title">Top Performer</h3>
            <span className="holdings-count">24h</span>
          </div>
          {bestPerformer ? (
            <div className="feature-coin">
              <p className="feature-name">
                {bestPerformer.name} <span>{bestPerformer.symbol}</span>
              </p>
              <p className="feature-price">{formatCurrency(bestPerformer.currentPrice || 0, metricsCurrency)}</p>
              <p className="feature-change status-positive">{formatPercent(bestPerformer.priceChange24h || 0)}</p>
              <p className="muted-copy">Market Cap: {formatCompactCurrency(bestPerformer.marketCap, metricsCurrency)}</p>
              <p className="muted-copy">Volume: {formatCompactCurrency(bestPerformer.totalVolume, metricsCurrency)}</p>
            </div>
          ) : (
            <p className="muted-copy">Top performer data unavailable right now.</p>
          )}
        </article>
      </section>

      <section className="card performers-card">
        <div className="holdings-header">
          <h3 className="section-title">Top Performers (24h)</h3>
          <span className="holdings-count">{topPerformers.length} assets</span>
        </div>
        {topPerformers.length ? (
          <div className="table-wrap">
            <table className="holdings-table">
              <thead>
                <tr>
                  <th>Coin</th>
                  <th>Price</th>
                  <th>24h Change</th>
                  <th>Market Cap</th>
                  <th>Volume</th>
                </tr>
              </thead>
              <tbody>
                {topPerformers.map((coin) => (
                  <tr key={coin.coinId}>
                    <td>
                      <div className="coin-cell">
                        <span className="coin-name">{coin.name}</span>
                        <span className="coin-id">{coin.symbol}</span>
                      </div>
                    </td>
                    <td>{formatCurrency(coin.currentPrice || 0, metricsCurrency)}</td>
                    <td>
                      <span className={coin.priceChange24h >= 0 ? "status-positive" : "status-negative"}>
                        {formatPercent(coin.priceChange24h || 0)}
                      </span>
                    </td>
                    <td>{formatCompactCurrency(coin.marketCap, metricsCurrency)}</td>
                    <td>{formatCompactCurrency(coin.totalVolume, metricsCurrency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted-copy">No performer data available.</p>
        )}
      </section>

      <section className="card news-card">
        <div className="holdings-header">
          <h3 className="section-title">Crypto News</h3>
          <span className="holdings-count">{news.length} stories</span>
        </div>

        {news.length ? (
          <ul className="news-list">
            {news.map((article) => (
              <li key={`${article.url}-${article.title}`}>
                <a href={article.url} target="_blank" rel="noreferrer">
                  <strong>{article.title}</strong>
                </a>
                <p>
                  {article.source}
                  {article.publishedAt ? ` • ${new Date(article.publishedAt).toLocaleString()}` : ""}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted-copy">News feed unavailable at the moment.</p>
        )}
      </section>

      <section className="card">
        <div className="holdings-header">
          <h3 className="section-title">Market Leaders</h3>
          <span className="holdings-count">{leaders.length} by market cap</span>
        </div>
        {leaders.length ? (
          <ul className="chip-list">
            {leaders.map((coin) => (
              <li key={coin.coinId}>
                <span>{coin.name}</span>
                <strong>{formatCurrency(coin.currentPrice || 0, metricsCurrency)}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted-copy">Leaders list unavailable right now.</p>
        )}
      </section>
    </div>
  );
};

export default HomePage;
