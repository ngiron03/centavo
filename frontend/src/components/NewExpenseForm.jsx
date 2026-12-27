import { useState } from 'react';
import { Button } from './Button.jsx';

const CATEGORIES = [
  'Comida',
  'Transporte',
  'Vivienda',
  'Servicios',
  'Salud',
  'Entretenimiento',
  'Otros',
];

function getTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function NewExpenseForm({ onSubmit, onCancel, isSubmitting, error }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Comida');
  const [date, setDate] = useState(getTodayIso);
  const [validationError, setValidationError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setValidationError('Ingresa un monto mayor que 0.');
      return;
    }
    if (!category.trim()) {
      setValidationError('Selecciona una categoría.');
      return;
    }
    if (!date) {
      setValidationError('Selecciona una fecha válida.');
      return;
    }

    setValidationError('');
    const success = await onSubmit({
      amount: numericAmount,
      category,
      date,
    });
    if (success) {
      setAmount('');
      setCategory('Comida');
      setDate(getTodayIso());
    }
  }

  const displayedError = validationError || error;

  return (
    <section className="panel expense-form-panel" aria-labelledby="new-expense-title">
      <div className="panel-header">
        <h2 id="new-expense-title" className="panel-title">
          Registrar nuevo gasto
        </h2>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <div className="expense-form-grid">
          <div className="field">
            <label htmlFor="expense-amount" className="field-label">
              Monto
            </label>
            <input
              id="expense-amount"
              name="amount"
              type="number"
              min="1"
              step="any"
              className="field-input"
              placeholder="50000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="expense-category" className="field-label">
              Categoría
            </label>
            <select
              id="expense-category"
              name="category"
              className="field-input"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="expense-date" className="field-label">
              Fecha
            </label>
            <input
              id="expense-date"
              name="date"
              type="date"
              className="field-input"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>
        </div>

        {displayedError ? (
          <p className="form-error" role="alert">
            {displayedError}
          </p>
        ) : null}

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar gasto'}
          </Button>
        </div>
      </form>
    </section>
  );
}
