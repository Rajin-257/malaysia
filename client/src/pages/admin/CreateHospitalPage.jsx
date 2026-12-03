import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Alert, Button, Card, Input, PageHeader } from '../../components/ui';

const initial = {
  name: '',
  username: '',
  password: '',
  confirmPassword: '',
  email: '',
  mobile: '',
};

export default function CreateHospitalPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/admin/hospitals', form);
      navigate('/admin/hospitals');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader title="Create Hospital" subtitle="Provision a new hospital login account" />
      <Card className="max-w-2xl">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <div className="sm:col-span-2">
            <Input label="Hospital Name" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
          </div>
          <Input label="Username" value={form.username} onChange={(e) => setField('username', e.target.value)} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} required />
          <Input label="Password" type="password" value={form.password} onChange={(e) => setField('password', e.target.value)} required />
          <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={(e) => setField('confirmPassword', e.target.value)} required />
          <div className="sm:col-span-2">
            <Input label="Mobile Number" value={form.mobile} onChange={(e) => setField('mobile', e.target.value)} />
          </div>
          {error ? (
            <div className="sm:col-span-2">
              <Alert>{error}</Alert>
            </div>
          ) : null}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating…' : 'Create Hospital'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
