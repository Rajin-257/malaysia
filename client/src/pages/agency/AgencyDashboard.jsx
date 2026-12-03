import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Badge, Card, PageHeader, StatCard, Table } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function AgencyDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['agency-dashboard'],
    queryFn: async () => (await api.get('/agency/dashboard')).data.data,
  });

  const summary = data?.summary || {};
  const live = data?.live || {};

  const workerColumns = [
    { key: 'workerName', label: 'Worker' },
    { key: 'passportNumber', label: 'Passport' },
    {
      key: 'hospital',
      label: 'Hospital',
      render: (row) => row.hospital?.name || '—',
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

  const updateColumns = [
    {
      key: 'worker',
      label: 'Worker',
      render: (row) => row.worker?.workerName || '—',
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
  ];

  return (
    <div>
      <PageHeader
        title="Agency Dashboard"
        subtitle="Live overview of your workers' medical report status"
      />

      {isLoading ? (
        <p className="text-ink-soft">Loading…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Registered" value={summary.totalRegistered ?? 0} />
            <StatCard label="Total Fit" value={summary.totalFit ?? 0} />
            <StatCard label="Total Unfit" value={summary.totalUnfit ?? 0} />
            <StatCard label="Total Failed Up" value={summary.totalFailedUp ?? 0} />
          </div>

          <Card className="mt-6">
            <h2 className="font-display text-2xl">Live Reports</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Today's Registrations" value={live.todayRegistrations ?? 0} />
              <StatCard label="Today's Fit" value={live.todayFit ?? 0} />
              <StatCard label="Today's Unfit" value={live.todayUnfit ?? 0} />
              <StatCard label="Today's Failed" value={live.todayFailed ?? 0} />
            </div>
          </Card>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <div>
              <h2 className="mb-3 font-display text-2xl">Latest Worker Registrations</h2>
              <Table columns={workerColumns} rows={data?.latestWorkers || []} emptyTitle="No registrations" />
            </div>
            <div>
              <h2 className="mb-3 font-display text-2xl">Latest Report Updates</h2>
              <Table columns={updateColumns} rows={data?.latestReportUpdates || []} emptyTitle="No updates" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
