export const formatCurrency = (value, currency = "USD") => {
  const safeNumber = Number.isFinite(value) ? value : 0;
  const safeCurrency = String(currency || "USD").toUpperCase().trim();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
      maximumFractionDigits: 2
    }).format(safeNumber);
  } catch (_error) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2
    }).format(safeNumber);
  }
};

export const formatNumber = (value, digits = 6) => {
  const safeNumber = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits
  }).format(safeNumber);
};

export const formatPercent = (value) => {
  const safeNumber = Number.isFinite(value) ? value : 0;
  return `${safeNumber.toFixed(2)}%`;
};
