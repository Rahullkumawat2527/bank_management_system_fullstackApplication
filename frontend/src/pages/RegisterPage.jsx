import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phoneNumber: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-cream">Meridian</h1>
          <p className="mt-1 text-sm text-cream/50">Open your account in a minute</p>
        </div>
        <div className="rounded-lg bg-cream p-7 shadow-xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Alert type="error">{error}</Alert>
            <Input label="Full name" required value={form.fullName} onChange={update('fullName')} placeholder="Jordan Rivera" />
            <Input label="Email" type="email" required value={form.email} onChange={update('email')} placeholder="you@example.com" />
            <Input label="Phone number" required value={form.phoneNumber} onChange={update('phoneNumber')} placeholder="+1 555 000 1234" />
            <Input
              label="Password"
              type="password"
              required
              value={form.password}
              onChange={update('password')}
              placeholder="At least 8 characters"
            />
            <Button type="submit" disabled={submitting} className="mt-2 w-full">
              {submitting ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-ink-900/60">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-teal-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
