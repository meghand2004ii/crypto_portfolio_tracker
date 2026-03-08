import ProfitLossIndicator from "./ProfitLossIndicator";
import { formatCurrency, formatNumber } from "../utils/formatters";

const HoldingsTable = ({ holdings, onEdit, onDelete, currency = "USD" }) => {
  if (!holdings.length) {
    return (
      <div className="empty-state">
        <h3>No holdings yet</h3>
        <p>Add your first asset from the panel on the left to start tracking profit and loss.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="holdings-table">
        <thead>
          <tr>
            <th>Coin</th>
            <th>Symbol</th>
            <th>Amount</th>
            <th>Buy Price</th>
            <th>Current Price</th>
            <th>Invested</th>
            <th>Current Value</th>
            <th>Profit/Loss</th>
            <th>Date Bought</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((holding) => (
            <tr key={holding._id}>
              <td>
                <div className="coin-cell">
                  <span className="coin-name">{holding.coinName}</span>
                  <span className="coin-id">{holding.coinId}</span>
                </div>
              </td>
              <td>
                <span className="symbol-pill">{holding.symbol}</span>
              </td>
              <td>{formatNumber(holding.amount)}</td>
              <td>{formatCurrency(holding.buyPrice, currency)}</td>
              <td>{formatCurrency(holding.currentPrice, currency)}</td>
              <td>{formatCurrency(holding.investedValue, currency)}</td>
              <td>{formatCurrency(holding.currentValue, currency)}</td>
              <td>
                <ProfitLossIndicator value={holding.profitLoss} percent={holding.profitLossPercent} currency={currency} />
              </td>
              <td>{new Date(holding.dateBought).toLocaleDateString()}</td>
              <td className="table-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(holding)}>
                  Edit
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(holding._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default HoldingsTable;
