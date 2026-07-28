import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Card from '../components/common/Card';
import AmountDisplay from '../components/common/AmountDisplay';
import { accountApi } from '../api/accountApi';
import { transactionApi } from '../api/transactionApi';

const typeStyles = {
  DEPOSIT: 'text-teal-600',
  TRANSFER_IN: 'text-teal-600',
  WITHDRAWAL: 'text-rose',
  TRANSFER_OUT: 'text-rose',
};

const sign = { DEPOSIT: '+', TRANSFER_IN: '+', WITHDRAWAL: '−', TRANSFER_OUT: '−' };

export default function HistoryPage() {
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    accountApi.getMyAccounts().then(({ data }) => {
      setAccounts(data.data);
      if (data.data.length > 0) setSelected(data.data[0].accountNumber);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    transactionApi.getHistory(selected)
      .then(({ data }) => setTransactions(data.data.content))
      .finally(() => setLoading(false));
  }, [selected]);

  return (
    <DashboardLayout>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Transaction history</h1>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="rounded-md border border-ink-950/15 bg-white px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.accountNumber}>{acc.accountNumber}</option>
          ))}
        </select>
      </header>

      <Card className="overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-ink-900/50">Loading…</p>
        ) : transactions.length === 0 ? (
          <p className="p-6 text-sm text-ink-900/50">No transactions yet for this account.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-950/10 text-left text-xs uppercase tracking-wide text-ink-900/50">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Reference</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 text-right font-medium">Amount</th>
                <th className="px-5 py-3 text-right font-medium">Balance</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-ink-950/5 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs text-ink-900/60">
                    {new Date(t.timestamp).toLocaleString()}
                  </td>
                  <td className="px-5 py-3">{t.type.replace('_', ' ')}</td>
                  <td className="px-5 py-3 font-mono text-xs text-ink-900/50">{t.referenceId}</td>
                  <td className="px-5 py-3 text-ink-900/70">{t.description || '—'}</td>
                  <td className={`px-5 py-3 text-right font-mono tabular-nums ${typeStyles[t.type]}`}>
                    {sign[t.type]}<AmountDisplay value={t.amount} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <AmountDisplay value={t.balanceAfter} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </DashboardLayout>
  );
}
