import { useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import ResourceForm from '../components/common/ResourceForm';
import { useItems } from '../hooks/useItems';
import { useApp } from '../hooks/useApp';
import { formatDate, truncateText } from '../utils/formatters';

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'archived', label: 'Archived' },
];

function Dashboard() {
  const { appConfig } = useApp();
  const {
    items,
    loading,
    submitting,
    error,
    clearError,
    setFilters,
    fetchItems,
    addItem,
    editItem,
    removeItem,
  } = useItems();

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const stats = useMemo(() => {
    return {
      total: items.length,
      active: items.filter((item) => item.status === 'active').length,
      pending: items.filter((item) => item.status === 'pending').length,
      archived: items.filter((item) => item.status === 'archived').length,
    };
  }, [items]);

  const handleApplyFilters = (event) => {
    event.preventDefault();
    setFilters({
      search: searchInput.trim(),
      category: categoryFilter.trim(),
      status: statusFilter,
    });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setCategoryFilter('');
    setStatusFilter('');
    setFilters({});
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setShowForm(true);
    clearError();
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
    clearError();
  };

  const handleCancelForm = () => {
    setEditingItem(null);
    setShowForm(false);
  };

  const handleFormSubmit = async (payload) => {
    if (editingItem) {
      await editItem(editingItem.id, payload);
    } else {
      await addItem(payload);
    }
    setEditingItem(null);
    setShowForm(false);
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete "${item.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    await removeItem(item.id);
    if (editingItem?.id === item.id) {
      setEditingItem(null);
      setShowForm(false);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'title',
      label: 'Title',
      render: (row) => <strong>{row.title}</strong>,
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => <span className="badge badge-neutral">{row.category}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={`badge badge-${row.status}`}>{row.status}</span>,
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="text-muted">{truncateText(row.description, 50)}</span>
      ),
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (row) => formatDate(row.created_at),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex-row">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleOpenEdit(row)}
            disabled={submitting}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDelete(row)}
            disabled={submitting}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">{appConfig.resourcePlural} Dashboard</h1>
          <p className="page-subtitle">
            Create, filter, update, and delete {appConfig.resourcePlural.toLowerCase()} records.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenCreate}>
          + New {appConfig.resourceSingular}
        </Button>
      </div>

      <div className="grid-stats">
        <Card>
          <div className="stat-label">Total {appConfig.resourcePlural}</div>
          <div className="stat-value">{stats.total}</div>
        </Card>
        <Card>
          <div className="stat-label">Active</div>
          <div className="stat-value">{stats.active}</div>
        </Card>
        <Card>
          <div className="stat-label">Pending</div>
          <div className="stat-value">{stats.pending}</div>
        </Card>
        <Card>
          <div className="stat-label">Archived</div>
          <div className="stat-value">{stats.archived}</div>
        </Card>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => fetchItems()}
          onDismiss={clearError}
        />
      )}

      {showForm && (
        <Card
          title={
            editingItem
              ? `Edit ${appConfig.resourceSingular} #${editingItem.id}`
              : `Create ${appConfig.resourceSingular}`
          }
          subtitle="All changes are validated and saved directly to PostgreSQL."
        >
          <ResourceForm
            key={editingItem ? editingItem.id : 'create'}
            initialData={editingItem}
            onSubmit={handleFormSubmit}
            onCancel={handleCancelForm}
            submitting={submitting}
            resourceLabel={appConfig.resourceSingular}
          />
        </Card>
      )}

      <Card
        title={`${appConfig.resourcePlural} List`}
        subtitle="Use filters below to query matching records from the API."
      >
        <div className="stack-md">
          <form onSubmit={handleApplyFilters} className="filter-bar">
            <Input
              label="Search"
              name="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title or description..."
            />
            <Input
              label="Category"
              name="category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              placeholder="Filter category..."
            />
            <Input
              label="Status"
              name="status"
              as="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={STATUS_FILTER_OPTIONS}
            />
            <div className="flex-row">
              <Button type="submit" variant="primary" size="md">
                Filter
              </Button>
              <Button type="button" variant="secondary" size="md" onClick={handleResetFilters}>
                Reset
              </Button>
            </div>
          </form>

          {loading ? (
            <Loading message={`Loading ${appConfig.resourcePlural.toLowerCase()}...`} />
          ) : (
            <Table
              columns={columns}
              data={items}
              emptyMessage={`No ${appConfig.resourcePlural.toLowerCase()} found. Click "+ New ${appConfig.resourceSingular}" to create one.`}
            />
          )}
        </div>
      </Card>
    </div>
  );
}

export default Dashboard;
