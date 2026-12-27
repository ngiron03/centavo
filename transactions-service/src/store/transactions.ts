import { randomUUID } from "node:crypto";

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface NewTransaction {
  amount: number;
  category: string;
  date: string;
}

const transactions: Transaction[] = [];

export function createTransaction(input: NewTransaction): Transaction {
  const tx: Transaction = { id: randomUUID(), ...input, createdAt: new Date().toISOString() };
  transactions.push(tx);
  return tx;
}

export function listTransactions(filter: { category?: string; from?: string; to?: string } = {}): Transaction[] {
  return transactions
    .filter((t) => !filter.category || t.category === filter.category)
    .filter((t) => !filter.from || t.date >= filter.from)
    .filter((t) => !filter.to || t.date <= filter.to)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}
