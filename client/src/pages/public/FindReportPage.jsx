import { useState } from 'react';
import { api } from '../../services/api';
import { Alert, Badge, Button, Card, Input } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function FindReportPage() {
  const [passportNumber, setPassportNumber] = useState('');
  const [workerName, setWorkerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/public/report/search', {
        passportNumber,
        workerName,
      });
      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-8">
      <div className="animate-rise">
        <p className="font-display text-5xl text-ink">Find Report</p>
        <p className="mt-2 text-ink-soft">
          Enter the worker name and passport number. Both are required for verification.
        </p>
      </div>

      <Card className="mt-8 animate-rise">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Worker Name"
            value={workerName}
            onChange={(e) => setWorkerName(e.target.value)}
            placeholder="Exact registered name"
            required
          />
          <Input
            label="Passport Number"
            value={passportNumber}
            onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
            placeholder="e.g. A1234567"
            required
          />
          {error ? <Alert>{error}</Alert> : null}
          <Button type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search Report'}
          </Button>
        </form>
      </Card>

      {result ? (
        <Card className="mt-6 animate-rise">
          {!result.found ? (
            <p className="text-ink-soft">{result.message}</p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-3xl text-ink">{result.summary.workerName}</p>
                  <p className="text-sm text-ink-soft">{result.summary.passportNumber}</p>
                </div>
                <Badge status={result.summary.status} />
              </div>
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <p>
                  <span className="text-ink-soft">Hospital:</span> {result.summary.hospitalName}
                </p>
                <p>
                  <span className="text-ink-soft">Agency:</span> {result.summary.agencyName}
                </p>
                <p>
                  <span className="text-ink-soft">Uploaded:</span>{' '}
                  {formatDate(result.summary.uploadedAt)}
                </p>
              </div>
              {result.summary.hasPdf ? (
                <a
                  href={`/api/v1/public/report/${result.accessToken}/download`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button>View PDF</Button>
                </a>
              ) : (
                <Alert tone="info">Status is available. No PDF has been uploaded yet.</Alert>
              )}
              <p className="text-xs text-ink-soft">
                Access token expires at {formatDate(result.expiresAt)}.
              </p>
            </div>
          )}
        </Card>
      ) : null}
    </section>
  );
}
