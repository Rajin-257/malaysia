import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Badge, PageHeader, Table } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function AgencyReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['agency-reports'],
    queryFn: async () => (await api.get('/agency/reports')).data.data,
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
      key: 'hospital',
      label: 'Hospital',
      render: (row) => row.hospital?.name || '—',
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
        <Link to={`/agency/workers/${row.workerId}`} className="text-teal hover:underline">
          Details
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Reports" subtitle="Read-only medical report status for your workers" />
      {isLoading ? (
        <p className="text-ink-soft">Loading…</p>
      ) : (
        <Table columns={columns} rows={data?.items || []} emptyTitle="No reports yet" />
      )}
    </div>
  );
}
