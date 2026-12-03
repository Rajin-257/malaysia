import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Alert, Button, Card, Input } from '../../components/ui';
import { dashboardPathForRole } from '../../utils/format';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={dashboardPathForRole(user.role)} replace />;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const loggedIn = await login(username, password);
      navigate(dashboardPathForRole(loggedIn.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="animate-rise text-center">
        <p className="font-display text-5xl text-ink">Welcome back</p>
        <p className="mt-2 text-ink-soft">Sign in to your MediTrack workspace</p>
      </div>
      <Card className="mt-8 animate-rise">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Username or Email"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          {error ? <Alert>{error}</Alert> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-ink-soft">
          <Link to="/forgot-password" className="text-teal hover:underline">
            Forgot password?
          </Link>
        </p>
      </Card>
    </section>
  );
}
