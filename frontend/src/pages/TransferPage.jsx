import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { accountApi } from '../api/accountApi';
import { transactionApi } from '../api/transactionApi';

export default function TransferPage() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ fromAccountNumber: '', toAccountNumber: '', amount: '', description: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    accountApi.getMyAccounts().then(({ data }) => {
      setAccounts(data.data);
      if (data.data.length > 0) {
        setForm((f) => ({ ...f, fromAccountNumber: data.data[0].accountNumber }));
      }
    });
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const { data } = await transactionApi.transfer(
        form.fromAccountNumber, form.toAccountNumber, Number(form.amount), form.description
      );
      setSuccess(`Transfer complete. Reference ${data.data.referenceId}.`);
      setForm({ ...form, toAccountNumber: '', amount: '', description: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer could not be completed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <h1 className="mb-6 font-display text-2xl font-semibold">Transfer funds</h1>
      <Card className="max-w-md p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Alert type="error">{error}</Alert>
          <Alert type="success">{success}</Alert>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-900/60">
              From account
            </span>
            <select
              required
              value={form.fromAccountNumber}
              onChange={update('fromAccountNumber')}
              className="w-full rounded-md border border-ink-950/15 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.accountNumber}>
                  {acc.accountNumber} — {acc.accountType} (${acc.balance.toFixed(2)})
                </option>
              ))}
            </select>
          </label>

          <Input
            label="To account number"
            required
            value={form.toAccountNumber}
            onChange={update('toAccountNumber')}
            placeholder="Recipient's account number"
          />
          <Input
            label="Amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={form.amount}
            onChange={update('amount')}
            placeholder="0.00"
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={update('description')}
            placeholder="What's this for?"
          />
          <Button type="submit" disabled={submitting} className="mt-2">
            {submitting ? 'Sending…' : 'Send transfer'}
          </Button>
        </form>
      </Card>
    </DashboardLayout>
  );
}
