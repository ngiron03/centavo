import { useCallback, useEffect, useState } from 'react';
import {
  createTransaction,
  fetchTransactions,
} from '../services/TransactionsService.js';

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const loadTransactions = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchTransactions();
      setTransactions(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar las transacciones.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTransaction = useCallback(
    async (payload) => {
      setIsSubmitting(true);
      setSubmitError('');
      try {
        const created = await createTransaction(payload);
        setTransactions((prev) => [created, ...prev]);
        return true;
      } catch (err) {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'No se pudo registrar el gasto.'
        );
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  return {
    transactions,
    isLoading,
    isSubmitting,
    error,
    submitError,
    refresh: loadTransactions,
    addTransaction,
    clearSubmitError: () => setSubmitError(''),
  };
}
