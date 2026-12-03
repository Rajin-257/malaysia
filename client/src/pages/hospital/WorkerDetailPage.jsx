import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../../services/api';
import {
  Alert,
  Badge,
  Button,
  Card,
  PageHeader,
  Select,
  TextArea,
} from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function WorkerDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [details, setDetails] = useState('');
  const [status, setStatus] = useState('UPLOADED');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['hospital-worker', id],
    queryFn: async () => (await api.get(`/hospital/workers/${id}`)).data.data,
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      const body = new FormData();
      body.append('file', file);
      body.append('details', details);
      body.append('status', status);
      return api.post(`/hospital/workers/${id}/reports`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      setMessage('Report uploaded successfully');
      setError('');
      setFile(null);
      setDetails('');
      queryClient.invalidateQueries({ queryKey: ['hospital-worker', id] });
    },
    onError: (err) => setError(err.message),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ reportId, nextStatus }) =>
      api.patch(`/hospital/reports/${reportId}/status`, {
        status: nextStatus,
        remarks: `Status set to ${nextStatus}`,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['hospital-worker', id] }),
  });

  if (isLoading) return <p className="text-ink-soft">Loading…</p>;
  if (!data) return <Alert>Worker not found</Alert>;

  return (
    <div>
      <PageHeader
        title={data.workerName}
        subtitle={`${data.passportNumber} · ${data.agency?.name || 'No agency'}`}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl">Registration</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-ink-soft">Registered</dt>
              <dd className="font-medium">{formatDate(data.registrationDate)}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Notes</dt>
              <dd className="font-medium">{data.notes || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Latest Status</dt>
              <dd className="mt-1">
                {data.latestReport ? <Badge status={data.latestReport.status} /> : '—'}
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="font-display text-2xl">Upload Report PDF</h2>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!file) {
                setError('Please choose a PDF file');
                return;
              }
              uploadMutation.mutate();
            }}
          >
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm"
            />
            <Select label="Initial Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="UPLOADED">Uploaded</option>
              <option value="FIT">Fit</option>
              <option value="UNFIT">Unfit</option>
              <option value="FAILED_UP">Failed Up</option>
              <option value="UNDER_REVIEW">Under Review</option>
            </Select>
            <TextArea
              label="Additional Details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
            {error ? <Alert>{error}</Alert> : null}
            {message ? <Alert tone="success">{message}</Alert> : null}
            <Button type="submit" disabled={uploadMutation.isPending}>
              Upload PDF
            </Button>
          </form>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-2xl">Report History</h2>
        <div className="mt-4 space-y-3">
          {(data.reports || []).map((report) => (
            <div
              key={report.id}
              className="flex flex-col gap-3 rounded-xl border border-line bg-surface/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge status={report.status} />
                  <span className="text-xs text-ink-soft">v{report.version}</span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">{formatDate(report.uploadedAt || report.createdAt)}</p>
                {report.details ? <p className="mt-1 text-sm">{report.details}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {report.fileStorageKey ? (
                  <a href={`/api/v1/hospital/reports/${report.id}/download`} target="_blank" rel="noreferrer">
                    <Button variant="secondary">View PDF</Button>
                  </a>
                ) : null}
                <Select
                  value={report.status}
                  onChange={(e) =>
                    statusMutation.mutate({ reportId: report.id, nextStatus: e.target.value })
                  }
                >
                  {['PENDING', 'UPLOADED', 'FIT', 'UNFIT', 'FAILED_UP', 'UNDER_REVIEW'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
