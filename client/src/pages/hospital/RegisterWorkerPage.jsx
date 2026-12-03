import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Alert, Button, Card, Input, PageHeader, Select, TextArea } from '../../components/ui';

export default function RegisterWorkerPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    workerName: '',
    passportNumber: '',
    agencyId: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const agenciesQuery = useQuery({
    queryKey: ['hospital-agencies'],
    queryFn: async () => (await api.get('/hospital/agencies')).data.data,
  });

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/hospital/workers', form);
      navigate(`/hospital/workers/${data.data.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader title="Register Worker" subtitle="Create a new medical registration record" />
      <Card className="max-w-2xl">
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input
            label="Worker Name"
            value={form.workerName}
            onChange={(e) => setForm({ ...form, workerName: e.target.value })}
            required
          />
          <Input
            label="Passport Number"
            value={form.passportNumber}
            onChange={(e) => setForm({ ...form, passportNumber: e.target.value.toUpperCase() })}
            required
          />
          <Select
            label="Agency"
            value={form.agencyId}
            onChange={(e) => setForm({ ...form, agencyId: e.target.value })}
            required
          >
            <option value="">Select agency</option>
            {(agenciesQuery.data || []).map((agency) => (
              <option key={agency.id} value={agency.id}>
                {agency.name}
              </option>
            ))}
          </Select>
          <TextArea
            label="Notes (optional)"
            rows={4}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          {error ? <Alert>{error}</Alert> : null}
          {!agenciesQuery.data?.length ? (
            <Alert tone="info">Create an agency first before registering workers.</Alert>
          ) : null}
          <Button type="submit" disabled={loading || !agenciesQuery.data?.length}>
            {loading ? 'Saving…' : 'Register Worker'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
