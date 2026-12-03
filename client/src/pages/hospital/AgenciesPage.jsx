import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../services/api';
import { Alert, Button, Card, Input, PageHeader, Table } from '../../components/ui';

const empty = {
  name: '',
  email: '',
  mobile: '',
  username: '',
  password: '',
  confirmPassword: '',
};

export default function AgenciesPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-agencies'],
    queryFn: async () => (await api.get('/hospital/agencies')).data.data,
  });

  const createMutation = useMutation({
    mutationFn: async () => api.post('/hospital/agencies', form),
    onSuccess: () => {
      setForm(empty);
      setError('');
      queryClient.invalidateQueries({ queryKey: ['hospital-agencies'] });
    },
    onError: (err) => setError(err.message),
  });

  const columns = [
    { key: 'name', label: 'Agency' },
    { key: 'email', label: 'Email' },
    {
      key: 'username',
      label: 'Login',
      render: (row) => row.users?.[0]?.username || '—',
    },
    {
      key: 'workers',
      label: 'Workers',
      render: (row) => row._count?.workers ?? 0,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => row.status,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Agencies"
        subtitle="Create agencies and associate them with your hospital for worker reporting"
      />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {isLoading ? (
          <p className="text-ink-soft">Loading…</p>
        ) : (
          <Table columns={columns} rows={data || []} emptyTitle="No agencies yet" />
        )}
        <Card>
          <h2 className="font-display text-2xl">Add Agency</h2>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
          >
            <Input label="Agency Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            <Input label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
            {error ? <Alert>{error}</Alert> : null}
            <Button type="submit" disabled={createMutation.isPending}>
              Create Agency
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
