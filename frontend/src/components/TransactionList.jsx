import { EmptyTransactionsState } from './EmptyTransactionsState.jsx';

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

function formatCategory(category) {
  if (!category) return '';
  const trimmed = String(category).trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function formatAmount(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return String(amount);
  return currencyFormatter.format(numeric);
}

export function TransactionList({
  transactions,
  isLoading,
  error,
  onCreateExpense,
}) {
  return (
    <section className="panel" aria-labelledby="transactions-heading">
      <div className="panel-header">
        <h2 id="transactions-heading" className="panel-title">
          Transacciones
        </h2>
        <span className="panel-meta">
          {transactions.length}{' '}
          {transactions.length === 1 ? 'movimiento' : 'movimientos'}
        </span>
      </div>

      {error ? (
        <div className="empty-state">
          <p className="form-error" role="alert">
            {error}
          </p>
        </div>
      ) : isLoading ? (
        <div className="empty-state">
          <p className="empty-description">Cargando transacciones...</p>
        </div>
      ) : transactions.length === 0 ? (
        <EmptyTransactionsState onCreateExpense={onCreateExpense} />
      ) : (
        <div className="table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Categoría</th>
                <th className="align-right">Monto</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.date}</td>
                  <td>
                    <span className="category-badge">
                      {formatCategory(transaction.category)}
                    </span>
                  </td>
                  <td className="align-right">
                    {formatAmount(transaction.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
