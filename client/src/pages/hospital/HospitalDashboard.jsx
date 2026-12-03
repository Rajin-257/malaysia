import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Badge, Button, PageHeader, StatCard, Table } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function HospitalDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['hospital-dashboard'],
    queryFn: async () => (await api.get('/hospital/dashboard')).data.data,
  });

  const totals = data?.totals || {};

  const columns = [
    { key: 'workerName', label: 'Worker' },
    { key: 'passportNumber', label: 'Passport' },
    {
      key: 'agency',
      label: 'Agency',
      render: (row) => row.agency?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (row.latestReport ? <Badge status={row.latestReport.status} /> : '—'),
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      render: (row) => formatDate(row.registrationDate),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Hospital Dashboard"
        subtitle="Registrations, reports, and live operational overview"
        actions={
          <div className="flex gap-2">
            <Link to="/hospital/workers/new">
              <Button>Register Worker</Button>
            </Link>
            <Link to="/hospital/workers">
              <Button variant="secondary">Search Workers</Button>
            </Link>
          </div>
        }
      />

      {isLoading ? (
        <p className="text-ink-soft">Loading…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Workers" value={totals.totalWorkers ?? 0} hint={`${totals.todayWorkers ?? 0} today`} />
            <StatCard label="Fit" value={totals.fit ?? 0} />
            <StatCard label="Unfit" value={totals.unfit ?? 0} />
            <StatCard label="Failed Up" value={totals.failedUp ?? 0} />
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Pending / Review" value={totals.pending ?? 0} />
            <StatCard label="Agents" value={totals.agents ?? 0} />
            <StatCard label="Agencies" value={totals.agencies ?? 0} />
          </div>
          <div className="mt-8">
            <h2 className="mb-3 font-display text-2xl">Latest Registrations</h2>
            <Table columns={columns} rows={data?.recentWorkers || []} emptyTitle="No workers yet" />
          </div>
        </>
      )}
    </div>
  );
}
