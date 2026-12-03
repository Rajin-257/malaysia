import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button, PageHeader, Table } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function HospitalsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-hospitals'],
    queryFn: async () => (await api.get('/admin/hospitals')).data.data,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) =>
      api.patch(`/admin/hospitals/${id}/status`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-hospitals'] }),
  });

  const columns = [
    { key: 'name', label: 'Hospital' },
    {
      key: 'username',
      label: 'Username',
      render: (row) => row.users?.[0]?.username || '—',
    },
    { key: 'email', label: 'Email' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={row.status === 'ACTIVE' ? 'text-teal-deep' : 'text-rose-700'}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'workers',
      label: 'Workers',
      render: (row) => row._count?.workers ?? 0,
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Link to={`/admin/hospitals/${row.id}`} className="text-teal hover:underline">
            View
          </Link>
          <button
            className="text-ink-soft hover:underline"
            onClick={() =>
              statusMutation.mutate({
                id: row.id,
                status: row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
              })
            }
          >
            {row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Hospitals"
        subtitle="All hospital accounts on the platform"
        actions={
          <Link to="/admin/hospitals/new">
            <Button>Add Hospital</Button>
          </Link>
        }
      />
      {isLoading ? (
        <p className="text-ink-soft">Loading…</p>
      ) : (
        <Table columns={columns} rows={data?.items || []} emptyTitle="No hospitals yet" />
      )}
    </div>
  );
}
