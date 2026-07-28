import React, { useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { transactionApi } from '../../api/transactionApi';

export default function DepositWithdrawModal({ mode, account, onClose, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isDeposit = mode === 'deposit';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isDeposit) {
        await transactionApi.deposit(account.accountNumber, Number(amount), description);
      } else {
        await transactionApi.withdraw(account.accountNumber, Number(amount), description);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || `Could not process ${mode}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-cream p-6 shadow-xl">
        <h2 className="mb-1 font-display text-lg font-semibold capitalize">{mode}</h2>
        <p className="mb-4 font-mono text-xs text-ink-900/50">{account.accountNumber}</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Alert type="error">{error}</Alert>
          <Input
            label="Amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
          <Input
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Paycheck, rent"
          />
          <div className="mt-2 flex gap-2">
            <Button type="button" variant="ghost" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="flex-1">
              {submitting ? 'Processing…' : `Confirm ${mode}`}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
