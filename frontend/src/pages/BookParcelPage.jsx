import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Normalize string or array error messages returned by the backend
const formatError = (msg, fallback) =>
  Array.isArray(msg) ? msg.join(', ') : msg || fallback;

/**
 * Customer page to book a new parcel.
 * Fetches hubs on mount, derives estimated charge during render, and submits via POST /parcels.
 */
export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  // Controlled form inputs
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  // Fetch all hubs from GET /hubs on mount
  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(formatError(data.message, 'Failed to load hubs'));
        }
        const hubList = data.data || [];
        setHubs(hubList);

        // Pre-select the first operational hub if available
        const firstActive = hubList.find((hub) => hub.isOperational);
        if (firstActive) {
          setOriginHubId(firstActive._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setHubsLoading(false);
      }
    };

    fetchHubs();
  }, []);

  // Derive estimated charge directly during render (never store in useState)
  const weight = Number(weightKg) || 0;
  const estimate = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1));

  // Submit booking to POST /parcels with Bearer token
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(formatError(data.message, 'Failed to book parcel'));
      }

      // Display the server-generated trackingId and reset fields
      setTrackingId(data.data?.trackingId || '');
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="page-hero">
        <div className="page-hero-copy">
          <span className="page-hero-eyebrow">SwiftParcel · Customer Dispatch</span>
          <h1>Book a Parcel</h1>
          <p>
            Select an operational origin hub, enter destination and weight, and review your
            estimated server rate.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-hero-ghost">
          View My Parcels
        </Link>
      </div>

      <div className="card form-card">
        {error && (
          <div className="alert alert-error" role="alert" aria-live="polite">
            {error}
          </div>
        )}

        {trackingId && (
          <div className="alert alert-success" role="status" aria-live="polite">
            <div>
              Parcel booked successfully. Tracking ID:{' '}
              <strong className="mono" translate="no">
                {trackingId}
              </strong>
            </div>
            <Link to="/my-parcels" className="btn-link">
              View in My Parcels
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack-form">
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              name="originHubId"
              required
              disabled={hubsLoading}
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
            >
              <option value="">
                {hubsLoading ? 'Loading hubs…' : 'Select an origin hub'}
              </option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city} - {hub.pincode})
                  {hub.isOperational ? '' : ' [Inactive]'}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              name="destinationCity"
              type="text"
              autoComplete="off"
              required
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="Pune…"
            />
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                name="weightKg"
                type="number"
                inputMode="decimal"
                autoComplete="off"
                step="0.1"
                min="0.1"
                max="30"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                name="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </div>
          </div>

          {/* Derived live during render; server computes authoritative charge */}
          <div className="estimate-box">
            <span>Estimated charge:</span>
            <strong className="mono">₹{new Intl.NumberFormat('en-IN').format(estimate)}</strong>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking…' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}
