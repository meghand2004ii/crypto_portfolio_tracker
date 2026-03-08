import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createHolding,
  deleteHolding,
  fetchPrices,
  getHoldings,
  updateHolding
} from "../api/client";
import AddEditHoldingForm from "../components/AddEditHoldingForm";
import HoldingsTable from "../components/HoldingsTable";
import ProfitLossIndicator from "../components/ProfitLossIndicator";
import { useAuth } from "../context/AuthContext";
import { useCurrency } from "../context/CurrencyContext";
import { formatCurrency } from "../utils/formatters";

const DashboardPage = () => {
  const [holdings, setHoldings] = useState([]);
  const [prices, setPrices] = useState({});
  const [editingHolding, setEditingHolding] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { token, logout } = useAuth();
  const { currency, convertFromUsd, convertToUsd } = useCurrency();
  const navigate = useNavigate();
  const selectedCurrencyCode = String(currency || "USD").toUpperCase();
  const selectedCurrencyParam = selectedCurrencyCode.toLowerCase();

  const loadData = async () => {
    try {
      setError("");
      setLoading(true);

      const holdingsData = await getHoldings(token);
      setHoldings(holdingsData);

      if (holdingsData.length) {
        const symbols = [...new Set(holdingsData.map((h) => h.symbol.toLowerCase()))];
        const pricesData = await fetchPrices(symbols, selectedCurrencyParam);
        setPrices(pricesData);
      } else {
        setPrices({});
      }
    } catch (err) {
      const message = err.response?.data?.message || "Failed to load dashboard";
      setError(message);
      if (err.response?.status === 401) {
        logout();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, selectedCurrencyParam]);

  const portfolioRows = useMemo(() => {
    return holdings.map((holding) => {
      const symbol = holding.symbol.toLowerCase();
      const currentPriceSelected = Number(prices[symbol]) || 0;
      const currentPriceUsd = convertToUsd(currentPriceSelected, selectedCurrencyCode);
      const investedUsd = holding.amount * holding.buyPrice;
      const currentUsd = holding.amount * currentPriceUsd;
      const profitUsd = currentUsd - investedUsd;
      const profitLossPercent = investedUsd ? (profitUsd / investedUsd) * 100 : 0;

      return {
        ...holding,
        buyPriceUsd: holding.buyPrice,
        buyPrice: convertFromUsd(holding.buyPrice, selectedCurrencyCode),
        currentPrice: currentPriceSelected,
        investedValue: convertFromUsd(investedUsd, selectedCurrencyCode),
        currentValue: convertFromUsd(currentUsd, selectedCurrencyCode),
        profitLoss: convertFromUsd(profitUsd, selectedCurrencyCode),
        profitLossPercent
      };
    });
  }, [holdings, prices, convertFromUsd, convertToUsd, selectedCurrencyCode]);

  const summary = useMemo(() => {
    const totalUsd = holdings.reduce(
      (acc, holding) => {
        const symbol = holding.symbol.toLowerCase();
        const currentPriceSelected = Number(prices[symbol]) || 0;
        const currentPriceUsd = convertToUsd(currentPriceSelected, selectedCurrencyCode);
        const investedUsd = holding.amount * holding.buyPrice;
        const currentUsd = holding.amount * currentPriceUsd;
        acc.investedUsd += investedUsd;
        acc.currentUsd += currentUsd;
        acc.pnlUsd += currentUsd - investedUsd;
        return acc;
      },
      { investedUsd: 0, currentUsd: 0, pnlUsd: 0 }
    );

    return {
      invested: convertFromUsd(totalUsd.investedUsd, selectedCurrencyCode),
      current: convertFromUsd(totalUsd.currentUsd, selectedCurrencyCode),
      pnl: convertFromUsd(totalUsd.pnlUsd, selectedCurrencyCode),
      investedUsd: totalUsd.investedUsd,
      pnlUsd: totalUsd.pnlUsd
    };
  }, [holdings, prices, convertFromUsd, convertToUsd, selectedCurrencyCode]);

  const totalPercent = summary.investedUsd ? (summary.pnlUsd / summary.investedUsd) * 100 : 0;

  const handleSubmitHolding = async (payload) => {
    setSaving(true);
    setError("");
    try {
      const normalizedPayload = {
        ...payload,
        buyPrice: convertToUsd(Number(payload.buyPrice), selectedCurrencyCode)
      };

      if (editingHolding) {
        await updateHolding(token, editingHolding._id, normalizedPayload);
      } else {
        await createHolding(token, normalizedPayload);
      }
      setEditingHolding(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save holding");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this holding?");
    if (!confirmDelete) return;

    setError("");
    try {
      await deleteHolding(token, id);
      if (editingHolding?._id === id) {
        setEditingHolding(null);
      }
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete holding");
    }
  };

  if (loading) {
    return (
      <div className="page dashboard-page">
        <div className="loading-shell card">
          <div className="loader" />
          <p>Syncing portfolio and live market prices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page dashboard-page">
      <section className="hero card">
        <div className="hero-head">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1 className="section-title">Portfolio Command Center</h1>
          </div>
        </div>
        <p className="hero-subtitle">Manage holdings, edit entries, and track live profit and loss.</p>
      </section>

      <section className="summary">
        <div className="summary-item">
          <span className="summary-label">Total Invested</span>
          <strong className="summary-value">{formatCurrency(summary.invested, selectedCurrencyCode)}</strong>
        </div>
        <div className="summary-item">
          <span className="summary-label">Current Value</span>
          <strong className="summary-value">{formatCurrency(summary.current, selectedCurrencyCode)}</strong>
        </div>
        <div className="summary-item">
          <span className="summary-label">Total Profit / Loss</span>
          <strong className="summary-value">
            <ProfitLossIndicator value={summary.pnl} percent={totalPercent} currency={selectedCurrencyCode} />
          </strong>
        </div>
      </section>

      {error && <p className="error-banner">{error}</p>}

      <div className="grid-two">
        <AddEditHoldingForm
          initialHolding={
            editingHolding
              ? {
                  ...editingHolding,
                  buyPrice: convertFromUsd(
                    editingHolding.buyPriceUsd ?? editingHolding.buyPrice,
                    selectedCurrencyCode
                  )
                }
              : null
          }
          onSubmit={handleSubmitHolding}
          onCancel={() => setEditingHolding(null)}
          submitting={saving}
          currency={selectedCurrencyCode}
        />
        <section className="card holdings-card">
          <div className="holdings-header">
            <h2 className="section-title">Open Positions</h2>
            <span className="holdings-count">{portfolioRows.length} assets</span>
          </div>
          <HoldingsTable
            holdings={portfolioRows}
            onEdit={setEditingHolding}
            onDelete={handleDelete}
            currency={selectedCurrencyCode}
          />
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;
