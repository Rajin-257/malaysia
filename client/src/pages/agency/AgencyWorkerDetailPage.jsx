import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { Alert, Badge, Button, Card, PageHeader } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function AgencyWorkerDetailPage() {
  const { id } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['agency-worker', id],
    queryFn: async () => (await api.get(`/agency/workers/${id}`)).data.data,
  });

  if (isLoading) return <p className="text-ink-soft">Loading…</p>;
  if (!data) return <Alert>Worker not found</Alert>;

  return (
    <div>
      <PageHeader
        title={data.workerName}
        subtitle={`${data.passportNumber} · ${data.hospital?.name || ''}`}
      />
      <Card>
        <h2 className="font-display text-2xl">Medical Reports</h2>
        <div className="mt-4 space-y-3">
          {(data.reports || []).map((report) => (
            <div
              key={report.id}
              className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <Badge status={report.status} />
                <p className="mt-2 text-sm text-ink-soft">{formatDate(report.updatedAt)}</p>
                {report.details ? <p className="mt-1 text-sm">{report.details}</p> : null}
              </div>
              {report.fileStorageKey ? (
                <a href={`/api/v1/agency/reports/${report.id}/download`} target="_blank" rel="noreferrer">
                  <Button variant="secondary">View PDF</Button>
                </a>
              ) : null}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
