import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Badge, PageHeader, Table } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['hospital-reports'],
    queryFn: async () => (await api.get('/hospital/reports')).data.data,
  });

  const columns = [
    {
      key: 'worker',
      label: 'Worker',
      render: (row) => row.worker?.workerName || '—',
    },
    {
      key: 'passport',
      label: 'Passport',
      render: (row) => `****${row.worker?.passportLast4 || ''}`,
    },
    {
      key: 'agency',
      label: 'Agency',
      render: (row) => row.agency?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge status={row.status} />,
    },
    {
      key: 'updatedAt',
      label: 'Updated',
      render: (row) => formatDate(row.updatedAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Link to={`/hospital/workers/${row.workerId}`} className="text-teal hover:underline">
          Open worker
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Report Management" subtitle="All medical reports for your hospital" />
      {isLoading ? (
        <p className="text-ink-soft">Loading…</p>
      ) : (
        <Table columns={columns} rows={data?.items || []} emptyTitle="No reports yet" />
      )}
    </div>
  );
}
