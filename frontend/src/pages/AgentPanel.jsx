import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Linear parcel delivery progression used to compute the next status
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const formatError = (msg, fallback) =>
  Array.isArray(msg) ? msg.join(', ') : msg || fallback;

/**
 * Lazy-loaded Agent & Admin operations panel.
 * Displays all parcels with one-step status progression and hub availability toggles.
 */
export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingParcelId, setUpdatingParcelId] = useState('');
  const [deletingParcelId, setDeletingParcelId] = useState('');
  const [togglingHubId, setTogglingHubId] = useState('');

  // Load all parcels and hubs in parallel on mount
  useEffect(() => {
    const loadOperationsData = async () => {
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/parcels/all`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!parcelsRes.ok) {
          throw new Error(formatError(parcelsData.message, 'Failed to load parcels'));
        }
        if (!hubsRes.ok) {
          throw new Error(formatError(hubsData.message, 'Failed to load hubs'));
        }

        setParcels(parcelsData.data || []);
        setHubs(hubsData.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadOperationsData();
  }, [token, logout, navigate]);

  // Compute next status from FLOW; returns null for delivered or cancelled parcels
  const getNextStatus = (currentStatus) => {
    const idx = FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= FLOW.length - 1) return null;
    return FLOW[idx + 1];
  };

  // Advance a parcel one step forward and update only that row in state
  const handleMoveNextStatus = async (parcel) => {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setError('');
    setUpdatingParcelId(parcel._id);

    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(formatError(data.message, 'Failed to update parcel status'));
      }

      // Preserve populated customerId / originHubId while updating status from server response
      const updated = data.data;
      setParcels((prev) =>
        prev.map((row) =>
          row._id === parcel._id ? { ...row, status: updated.status } : row
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingParcelId('');
    }
  };

  // Admin-only hard delete via DELETE /parcels/:id with confirmation prompt
  const handleDeleteParcel = async (parcel) => {
    if (!window.confirm(`Permanently delete parcel ${parcel.trackingId}?`)) {
      return;
    }

    setError('');
    setDeletingParcelId(parcel._id);

    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(formatError(data.message, 'Failed to delete parcel'));
      }

      setParcels((prev) => prev.filter((row) => row._id !== parcel._id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingParcelId('');
    }
  };

  // Toggle hub isOperational via PATCH /hubs/:id and update only that hub in state
  const handleToggleHub = async (hubId) => {
    setError('');
    setTogglingHubId(hubId);

    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(formatError(data.message, 'Failed to toggle hub status'));
      }

      const updatedHub = data.data;
      setHubs((prev) => prev.map((hub) => (hub._id === hubId ? updatedHub : hub)));
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingHubId('');
    }
  };

  const isAdmin = role === 'admin';

  // Derived operations metrics for the unified header and Admin KPI strip
  const activeCount = parcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalRevenue = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (Number(p.charge) || 0), 0);
  const operationalHubsCount = hubs.filter((h) => h.isOperational).length;

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <section className="page-section">
      <div className="page-hero">
        <div className="page-hero-copy">
          <span className="page-hero-eyebrow">
            {isAdmin ? 'SwiftParcel · Admin Control' : 'SwiftParcel · Delivery Operations'}
          </span>
          <h1>{isAdmin ? 'Admin Panel' : 'Agent Panel'}</h1>
          <p>
            {isAdmin
              ? 'Monitor system-wide revenue, dispatch progression, and hub availability.'
              : 'Advance active parcel shipments step-by-step and manage hub availability.'}
          </p>
        </div>

        <div className="hero-metrics">
          <span className="hero-metric-pill mono">{parcels.length} Parcels</span>
          <span className="hero-metric-pill mono">{activeCount} Active</span>
          <span className="hero-metric-pill mono">
            {operationalHubsCount}/{hubs.length} Hubs Live
          </span>
        </div>
      </div>

      {isAdmin && !loading && (
        <div className="kpi-grid" aria-label="Admin overview metrics">
          <div className="card kpi-card">
            <span className="kpi-label">Total Parcels</span>
            <strong className="kpi-value mono">{parcels.length}</strong>
          </div>
          <div className="card kpi-card">
            <span className="kpi-label">In Pipeline</span>
            <strong className="kpi-value mono">{activeCount}</strong>
          </div>
          <div className="card kpi-card">
            <span className="kpi-label">Delivered</span>
            <strong className="kpi-value mono">{deliveredCount}</strong>
          </div>
          <div className="card kpi-card">
            <span className="kpi-label">Active Revenue</span>
            <strong className="kpi-value mono">
              ₹{new Intl.NumberFormat('en-IN').format(totalRevenue)}
            </strong>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" aria-live="polite">
          {error}
        </div>
      )}

      {loading ? (
        <p className="status-banner" role="status" aria-live="polite">
          Loading parcels and hubs…
        </p>
      ) : (
        <>
          {/* Section 1: All Parcels Table */}
          <div className="card panel-card">
            <div className="panel-card-head">
              <h2>All Parcels ({filteredParcels.length})</h2>
              <div className="filter-group">
                <label htmlFor="agentStatusFilter">Status filter</label>
                <select
                  id="agentStatusFilter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All</option>
                  <option value="booked">booked</option>
                  <option value="in-transit">in-transit</option>
                  <option value="out-for-delivery">out-for-delivery</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>

            {filteredParcels.length === 0 ? (
              <p className="muted-text">No parcels match this status.</p>
            ) : (
              <div className="table-wrapper">
                <table className="parcels-table">
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Customer</th>
                      <th>Destination</th>
                      <th>Current Status</th>
                      <th>Charge</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParcels.map((parcel) => {
                      const nextStatus = getNextStatus(parcel.status);
                      const isTerminal =
                        parcel.status === 'delivered' || parcel.status === 'cancelled';

                      return (
                        <tr key={parcel._id}>
                          <td className="mono" translate="no">
                            {parcel.trackingId}
                          </td>
                          <td>
                            <div className="cell-primary">{parcel.customerId?.name || 'Unknown'}</div>
                            <div className="muted-text small-text">
                              {parcel.customerId?.email || ''}
                            </div>
                          </td>
                          <td>{parcel.destinationCity}</td>
                          <td>
                            <span className={`status-pill status-${parcel.status}`}>
                              {parcel.status}
                            </span>
                          </td>
                          <td className="mono">
                            ₹{new Intl.NumberFormat('en-IN').format(parcel.charge ?? 0)}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                title={nextStatus ? `Advance to ${nextStatus}` : undefined}
                                disabled={
                                  isTerminal || !nextStatus || updatingParcelId === parcel._id
                                }
                                onClick={() => handleMoveNextStatus(parcel)}
                              >
                                {updatingParcelId === parcel._id
                                  ? 'Updating…'
                                  : 'Move to next status'}
                              </button>

                              {isAdmin && (
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-sm"
                                  disabled={deletingParcelId === parcel._id}
                                  onClick={() => handleDeleteParcel(parcel)}
                                >
                                  {deletingParcelId === parcel._id ? 'Deleting…' : 'Delete'}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 2: Hubs Availability */}
          <div className="card panel-card">
            <h2>Hubs</h2>
            <ul className="hub-list">
              {hubs.map((hub) => (
                <li key={hub._id} className="hub-row">
                  <div className="min-w-0">
                    <div className="hub-name">{hub.name}</div>
                    <div className="muted-text mono">
                      {hub.city} - {hub.pincode}
                    </div>
                  </div>
                  <div className="hub-actions">
                    <span
                      className={`status-pill ${
                        hub.isOperational ? 'pill-active' : 'pill-inactive'
                      }`}
                    >
                      {hub.isOperational ? 'Operational' : 'Inactive'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={togglingHubId === hub._id}
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      {togglingHubId === hub._id ? 'Updating…' : 'Toggle'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
