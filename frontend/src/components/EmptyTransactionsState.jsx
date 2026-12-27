import { Button } from './Button.jsx';

export function EmptyTransactionsState({ onCreateExpense }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h10" />
        </svg>
      </div>
      <h3 className="empty-title">Aún no tienes transacciones</h3>
      <p className="empty-description">
        Cuando registres tu primer gasto o ingreso, aparecerá listado aquí con
        su fecha, categoría y monto.
      </p>
      <Button variant="primary" onClick={onCreateExpense}>
        Registrar gasto
      </Button>
    </div>
  );
}
