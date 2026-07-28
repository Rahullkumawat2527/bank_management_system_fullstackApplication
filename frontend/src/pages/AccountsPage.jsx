import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import AmountDisplay from '../components/common/AmountDisplay';
import DepositWithdrawModal from '../components/account/DepositWithdrawModal';
import { accountApi } from '../api/accountApi';

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // { mode: 'deposit' | 'withdraw', account }

  const loadAccounts = () => {
    setLoading(true);
    accountApi.getMyAccounts()
      .then(({ data }) => setAccounts(data.data))
      .finally(() => setLoading(false));
  };

  useEffect(loadAccounts, []);

  const handleCreate = async (accountType) => {
    setError('');
    setCreating(true);
    try {
      await accountApi.createAccount(accountType);
      loadAccounts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not open account');
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout>
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Accounts</h1>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={creating} onClick={() => handleCreate('SAVINGS')}>
            + Savings account
          </Button>
          <Button variant="ghost" disabled={creating} onClick={() => handleCreate('CURRENT')}>
            + Current account
          </Button>
        </div>
      </header>

      <Alert type="error">{error}</Alert>

      {loading ? (
        <p className="mt-4 text-sm text-ink-900/50">Loading accounts…</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => (
            <Card key={acc.id} className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-teal-500/10 px-2.5 py-0.5 text-xs font-medium text-teal-600">
                  {acc.accountType}
                </span>
                <span className="text-xs font-medium text-ink-900/50">{acc.status}</span>
              </div>
              <p className="font-mono text-xs text-ink-900/50">{acc.accountNumber}</p>
              <AmountDisplay value={acc.balance} size="lg" className="mb-4 mt-2 block" />
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => setModal({ mode: 'deposit', account: acc })}>
                  Deposit
                </Button>
                <Button variant="ghost" className="flex-1" onClick={() => setModal({ mode: 'withdraw', account: acc })}>
                  Withdraw
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modal && (
        <DepositWithdrawModal
          mode={modal.mode}
          account={modal.account}
          onClose={() => setModal(null)}
          onSuccess={() => {
            setModal(null);
            loadAccounts();
          }}
        />
      )}
    </DashboardLayout>
  );
}
