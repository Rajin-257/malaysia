import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Badge, Button, Input, PageHeader, Table } from '../../components/ui';

export default function AgencySearchPage() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function onSearch(e) {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await api.get('/agency/workers/search', { params: { q } });
      setRows(data.data);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  const columns = [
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
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Link to={`/agency/workers/${row.id}`} className="text-teal hover:underline">
          Details
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Worker Search" subtitle="Search your agency workers by passport or name" />
      <form className="mb-4 flex flex-col gap-3 sm:flex-row" onSubmit={onSearch}>
        <Input
          className="sm:min-w-80"
          placeholder="Passport number or worker name"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </Button>
      </form>
      {searched ? (
        <Table columns={columns} rows={rows} emptyTitle="No matching workers" />
      ) : (
        <p className="text-sm text-ink-soft">Enter a query to search your agency records.</p>
      )}
    </div>
  );
}
