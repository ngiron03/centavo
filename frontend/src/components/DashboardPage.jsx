import { useMemo, useState } from 'react';
import { BrandLogo } from './BrandLogo.jsx';
import { Button } from './Button.jsx';
import { NewExpenseForm } from './NewExpenseForm.jsx';
import { TransactionList } from './TransactionList.jsx';
import { useTransactions } from '../hooks/useTransactions.js';

const NAV_ITEMS = [
  { id: 'transactions', label: 'Transacciones', active: true },
  { id: 'budgets', label: 'Presupuestos', active: false, badge: 'Pronto' },
  { id: 'notifications', label: 'Alertas', active: false, badge: 'Pronto' },
  { id: 'reports', label: 'Reportes', active: false, badge: 'Pronto' },
];

const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

function formatCurrency(value) {
  return currencyFormatter.format(value);
}

export function DashboardPage({ user, onLogout, isLoggingOut }) {
  const {
    transactions,
    isLoading,
    isSubmitting,
    error,
    submitError,
    addTransaction,
    clearSubmitError,
  } = useTransactions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const totalExpenses = useMemo(
    () =>
      transactions.reduce(
        (sum, transaction) => sum + (Number(transaction.amount) || 0),
        0
      ),
    [transactions]
  );

  function handleOpenForm() {
    clearSubmitError();
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    clearSubmitError();
    setIsFormOpen(false);
  }

  async function handleCreateExpense(payload) {
    const ok = await addTransaction(payload);
    if (ok) {
      setIsFormOpen(false);
    }
    return ok;
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <BrandLogo />
          <nav aria-label="Navegación principal">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item${item.active ? ' active' : ''}`}
                    disabled={!item.active}
                    aria-current={item.active ? 'page' : undefined}
                  >
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="nav-badge">{item.badge}</span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="sidebar-footer">
          <span className="user-email" title={user?.email}>
            {user?.email}
          </span>
          <Button
            variant="secondary"
            block
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            Cerrar sesión
          </Button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1 className="page-title">Resumen financiero</h1>
            <p className="page-subtitle">
              Consulta tus movimientos recientes y mantén tus gastos bajo
              control.
            </p>
          </div>
          <Button variant="primary" onClick={handleOpenForm}>
            Nuevo gasto
          </Button>
        </header>

        <section className="summary-grid" aria-label="Resumen de saldo">
          <article className="summary-card">
            <p className="summary-label">Balance del mes</p>
            <p className="summary-value">
              {formatCurrency(-totalExpenses)}
            </p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Ingresos</p>
            <p className="summary-value">{formatCurrency(0)}</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Gastos</p>
            <p className="summary-value">{formatCurrency(totalExpenses)}</p>
          </article>
        </section>

        {isFormOpen ? (
          <NewExpenseForm
            onSubmit={handleCreateExpense}
            onCancel={handleCloseForm}
            isSubmitting={isSubmitting}
            error={submitError}
          />
        ) : null}

        <TransactionList
          transactions={transactions}
          isLoading={isLoading}
          error={error}
          onCreateExpense={handleOpenForm}
        />
      </main>
    </div>
  );
}
