import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../services/api';
import { Alert, Button, Card, Input, PageHeader, Table } from '../../components/ui';

const empty = {
  name: '',
  username: '',
  email: '',
  mobile: '',
  password: '',
  confirmPassword: '',
};

export default function AgentsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-agents'],
    queryFn: async () => (await api.get('/hospital/agents')).data.data,
  });

  const createMutation = useMutation({
    mutationFn: async () => api.post('/hospital/agents', form),
    onSuccess: () => {
      setForm(empty);
      setError('');
      queryClient.invalidateQueries({ queryKey: ['hospital-agents'] });
    },
    onError: (err) => setError(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => api.patch(`/hospital/agents/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['hospital-agents'] }),
  });

  const columns = [
    { key: 'name', label: 'Name', render: (row) => row.user?.name },
    { key: 'username', label: 'Username', render: (row) => row.user?.username },
    { key: 'email', label: 'Email', render: (row) => row.user?.email },
    {
      key: 'status',
      label: 'Status',
      render: (row) => row.status,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          className="text-teal hover:underline"
          onClick={() =>
            statusMutation.mutate({
              id: row.id,
              status: row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
            })
          }
        >
          {row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Agent Management" subtitle="Create and manage hospital agent accounts" />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        {isLoading ? (
          <p className="text-ink-soft">Loading…</p>
        ) : (
          <Table columns={columns} rows={data || []} emptyTitle="No agents yet" />
        )}
        <Card>
          <h2 className="font-display text-2xl">Add Agent</h2>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
          >
            <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
            {error ? <Alert>{error}</Alert> : null}
            <Button type="submit" disabled={createMutation.isPending}>
              Create Agent
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
