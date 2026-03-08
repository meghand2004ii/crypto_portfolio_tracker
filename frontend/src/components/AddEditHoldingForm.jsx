import { useEffect, useState } from "react";

const blankForm = {
  coinId: "",
  coinName: "",
  symbol: "",
  amount: "",
  buyPrice: "",
  dateBought: ""
};

const toDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const AddEditHoldingForm = ({ initialHolding, onSubmit, onCancel, submitting, currency = "USD" }) => {
  const [form, setForm] = useState(blankForm);

  useEffect(() => {
    if (initialHolding) {
      setForm({
        coinId: initialHolding.coinId || "",
        coinName: initialHolding.coinName || "",
        symbol: initialHolding.symbol || "",
        amount: initialHolding.amount?.toString() || "",
        buyPrice: initialHolding.buyPrice?.toString() || "",
        dateBought: toDateInput(initialHolding.dateBought)
      });
      return;
    }
    setForm(blankForm);
  }, [initialHolding]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      coinId: form.coinId.trim().toLowerCase(),
      coinName: form.coinName.trim(),
      symbol: form.symbol.trim().toUpperCase(),
      amount: Number(form.amount),
      buyPrice: Number(form.buyPrice)
    });
  };

  return (
    <div className="card form-card">
      <h2 className="section-title">{initialHolding ? "Edit Holding" : "Add Holding"}</h2>
      <p className="form-subtitle">
        {initialHolding
          ? "Update your position details and keep your portfolio accurate."
          : "Add a position with your entry price to track real-time performance."}
      </p>
      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="coinId">Coin ID (CoinGecko)</label>
          <input id="coinId" name="coinId" value={form.coinId} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="coinName">Coin Name</label>
          <input id="coinName" name="coinName" value={form.coinName} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="symbol">Symbol</label>
          <input id="symbol" name="symbol" value={form.symbol} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="any"
            value={form.amount}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="buyPrice">Buy Price ({currency})</label>
          <input
            id="buyPrice"
            name="buyPrice"
            type="number"
            min="0"
            step="any"
            value={form.buyPrice}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="dateBought">Date Bought</label>
          <input
            id="dateBought"
            name="dateBought"
            type="date"
            value={form.dateBought}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group full-width">
          <div className="btn-row">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : initialHolding ? "Update Holding" : "Add Holding"}
            </button>
            {initialHolding && (
              <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
                Cancel Edit
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddEditHoldingForm;
