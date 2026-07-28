import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Card from '../components/common/Card';
import AmountDisplay from '../components/common/AmountDisplay';
import { accountApi } from '../api/accountApi';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    accountApi.getMyAccounts()
      .then(({ data }) => setAccounts(data.data))
      .finally(() => setLoading(false));
  }, []);

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <DashboardLayout>
      <header className="mb-8">
        <p className="text-sm text-ink-900/50">Good to see you,</p>
        <h1 className="font-display text-2xl font-semibold">{user?.fullName}</h1>
      </header>

      <Card className="mb-8 bg-ink-950 p-7 text-cream">
        <p className="text-sm text-cream/50">Total balance across accounts</p>
        <AmountDisplay value={totalBalance} size="xl" className="mt-2 block" />
      </Card>

      <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-ink-900/60">
        Your accounts
      </h2>
      {loading ? (
        <p className="text-sm text-ink-900/50">Loading accounts…</p>
      ) : accounts.length === 0 ? (
        <Card className="p-6 text-sm text-ink-900/60">
          No accounts yet. Open one from the Accounts tab to get started.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => (
            <Card key={acc.id} className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-medium text-teal-600">
                  {acc.accountType}
                </span>
                <span className={`text-xs font-medium ${acc.status === 'ACTIVE' ? 'text-teal-600' : 'text-amber'}`}>
                  {acc.status}
                </span>
              </div>
              <p className="font-mono text-xs text-ink-900/50">{acc.accountNumber}</p>
              <AmountDisplay value={acc.balance} size="lg" className="mt-2 block" />
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
