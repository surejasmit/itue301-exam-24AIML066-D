import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Status options for client-side filtering (no extra API call)
const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

/**
 * Displays the logged-in customer's parcels fetched from GET /parcels/my,
 * supports render-time status filtering, and handles parcel cancellation.
 */
export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Three core data-fetching states
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Client-side filter state
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch customer's parcels from GET /parcels/my on mount
  useEffect(() => {
    const fetchMyParcels = async () => {
      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Clear session and redirect to login on 401 Unauthorized
        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Fetch failed');
        }

        setParcels(data.data || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyParcels();
  }, [token, logout, navigate]);

  // Cancel a booked parcel by finding its _id from trackingId and updating only that item
  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    setError('');
    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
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
        throw new Error(data.message || 'Could not cancel parcel');
      }

      // Replace only the updated parcel in state (no full list re-fetch)
      const updatedParcel = data.data;
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? updatedParcel : p))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Filter already-fetched parcels at render time without making a new API request
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  // Derived summary counts for the header metric strip
  const activeCount = parcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <section className="page-section">
      <div className="page-hero">
        <div className="page-hero-copy">
          <span className="page-hero-eyebrow">SwiftParcel · Shipment Tracker</span>
          <h1>My Parcels</h1>
          <p>View your booked shipments, filter by status, or cancel pending dispatches.</p>
          <div className="hero-metrics">
            <span className="hero-metric-pill mono">{parcels.length} Total</span>
            <span className="hero-metric-pill mono">{activeCount} Active</span>
            <span className="hero-metric-pill mono">{deliveredCount} Delivered</span>
          </div>
        </div>

        <div className="toolbar-actions">
          <div className="filter-group filter-group-hero">
            <label htmlFor="statusFilter">Filter by status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <Link to="/book" className="btn btn-hero-light">
            Book New Parcel
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" aria-live="polite">
          {error}
        </div>
      )}

      {loading && (
        <div role="status" aria-live="polite">
          <p className="status-banner">Loading your parcels…</p>
          <div className="parcel-grid" aria-busy="true">
            <div className="card skeleton-card" />
            <div className="card skeleton-card" />
            <div className="card skeleton-card" />
          </div>
        </div>
      )}

      {!loading && !error && parcels.length === 0 && (
        <div className="card empty-state">
          <p className="muted-text">You have not booked any parcels yet.</p>
          <Link to="/book" className="btn btn-primary">
            Book Your First Parcel
          </Link>
        </div>
      )}

      {!loading && parcels.length > 0 && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p className="muted-text">No parcels match the “{statusFilter}” status.</p>
        </div>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
