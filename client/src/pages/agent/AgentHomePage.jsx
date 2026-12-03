import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { Card, PageHeader } from '../../components/ui';

export default function AgentHomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['agent-dashboard'],
    queryFn: async () => (await api.get('/agent/dashboard')).data.data,
  });

  return (
    <div>
      <PageHeader title="Agent Home" subtitle="Limited access workspace" />
      <Card>
        {isLoading ? (
          <p className="text-ink-soft">Loading…</p>
        ) : (
          <>
            <p className="font-display text-3xl text-ink">{data?.hospital?.name || 'Hospital Agent'}</p>
            <p className="mt-3 max-w-2xl text-ink-soft">{data?.message}</p>
          </>
        )}
      </Card>
    </div>
  );
}
