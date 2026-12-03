import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Badge, Button, Input, PageHeader, Table } from '../../components/ui';
import { formatDate } from '../../utils/format';

export default function WorkersPage() {
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');

  const listQuery = useQuery({
    queryKey: ['hospital-workers', search],
    queryFn: async () => {
      if (search) {
        return (await api.get('/hospital/workers/search', { params: { q: search } })).data.data;
      }
      return (await api.get('/hospital/workers')).data.data.items;
    },
  });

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
      label: 'Report Status',
      render: (row) => (row.latestReport ? <Badge status={row.latestReport.status} /> : '—'),
    },
    {
      key: 'registrationDate',
      label: 'Registered',
      render: (row) => formatDate(row.registrationDate),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Link to={`/hospital/workers/${row.id}`} className="text-teal hover:underline">
          Open
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Workers"
        subtitle="Search and manage registered workers"
        actions={
          <Link to="/hospital/workers/new">
            <Button>Add Registration</Button>
          </Link>
        }
      />
      <form
        className="mb-4 flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(q.trim());
        }}
      >
        <Input
          className="sm:min-w-80"
          placeholder="Search by passport or name"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Button type="submit">Search</Button>
        {search ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setQ('');
              setSearch('');
            }}
          >
            Clear
          </Button>
        ) : null}
      </form>
      {listQuery.isLoading ? (
        <p className="text-ink-soft">Loading…</p>
      ) : (
        <Table columns={columns} rows={listQuery.data || []} emptyTitle="No workers found" />
      )}
    </div>
  );
}
