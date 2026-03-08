import { formatCurrency, formatPercent } from "../utils/formatters";

const ProfitLossIndicator = ({ value, percent, currency = "USD" }) => {
  const className = value > 0 ? "status-positive" : value < 0 ? "status-negative" : "status-neutral";
  const sign = value > 0 ? "+" : "";

  return (
    <span className={className}>
      {`${sign}${formatCurrency(value, currency)} (${sign}${formatPercent(percent)})`}
    </span>
  );
};

export default ProfitLossIndicator;
