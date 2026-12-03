import { useState } from 'react';
import { api } from '../../services/api';
import { Alert, Button, Card, Input } from '../../components/ui';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function requestReset(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      if (data.data?.resetToken) setResetToken(data.data.resetToken);
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitReset(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/reset-password', {
        token: token || resetToken,
        newPassword,
        confirmPassword,
      });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="mx-auto w-full max-w-lg px-5 py-10">
      <p className="font-display text-5xl text-ink">Reset Password</p>
      <Card className="mt-6 space-y-8">
        <form className="space-y-3" onSubmit={requestReset}>
          <Input label="Account Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Button type="submit">Request Reset</Button>
        </form>
        <form className="space-y-3 border-t border-line pt-6" onSubmit={submitReset}>
          <Input label="Reset Token" value={token || resetToken} onChange={(e) => setToken(e.target.value)} required />
          <Input label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <Input label="Confirm Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          <Button type="submit">Set New Password</Button>
        </form>
        {error ? <Alert>{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}
      </Card>
    </section>
  );
}
