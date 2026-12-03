import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../../services/api';
import { Alert, Button, Card, Input, PageHeader } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function HospitalDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-hospital', id],
    queryFn: async () => (await api.get(`/admin/hospitals/${id}`)).data.data,
  });

  const resetMutation = useMutation({
    mutationFn: async () =>
      api.post(`/admin/hospitals/${id}/reset-password`, { password, confirmPassword }),
    onSuccess: () => {
      setMessage('Password reset successfully');
      setError('');
      setPassword('');
      setConfirmPassword('');
      queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
    },
    onError: (err) => setError(err.message),
  });

  if (isLoading) return <p className="text-ink-soft">Loading…</p>;
  if (!data) return <Alert>Hospital not found</Alert>;

  return (
    <div>
      <PageHeader title={data.name} subtitle={data.email} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl">Details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-ink-soft">Status</dt>
              <dd className="font-medium">{data.status}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Username</dt>
              <dd className="font-medium">{data.users?.[0]?.username || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Mobile</dt>
              <dd className="font-medium">{data.mobile || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Workers / Agents / Reports</dt>
              <dd className="font-medium">
                {data._count?.workers ?? 0} / {data._count?.agents ?? 0} / {data._count?.reports ?? 0}
              </dd>
            </div>
            <div>
              <dt className="text-ink-soft">Created</dt>
              <dd className="font-medium">{formatDate(data.createdAt)}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="font-display text-2xl">Reset Password</h2>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              resetMutation.mutate();
            }}
          >
            <Input
              label="New Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {error ? <Alert>{error}</Alert> : null}
            {message ? <Alert tone="success">{message}</Alert> : null}
            <Button type="submit" disabled={resetMutation.isPending}>
              Reset Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
