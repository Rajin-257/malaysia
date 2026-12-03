import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Button, PageHeader, StatCard } from '../../components/ui';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get('/admin/dashboard')).data.data,
  });

  const totals = data?.totals || {};

  return (
    <div>
      <PageHeader
        title="Super Admin"
        subtitle="Create and manage hospitals across the platform"
        actions={
          <Link to="/admin/hospitals/new">
            <Button>Add Hospital</Button>
          </Link>
        }
      />
      {isLoading ? (
        <p className="text-ink-soft">Loading dashboard…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Hospitals" value={totals.hospitals ?? 0} hint={`${totals.activeHospitals ?? 0} active`} />
          <StatCard label="Agencies" value={totals.agencies ?? 0} />
          <StatCard label="Workers" value={totals.workers ?? 0} />
          <StatCard label="Reports" value={totals.reports ?? 0} />
        </div>
      )}
    </div>
  );
}
