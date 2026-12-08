// Colour-map object for parcel status pill badges (accessible high-contrast pairs)
const STATUS_COLORS = {
  booked: { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd' },
  'in-transit': { bg: '#ffedd5', text: '#9a3412', border: '#fdba74' },
  'out-for-delivery': { bg: '#f3e8ff', text: '#6b21a8', border: '#d8b4fe' },
  delivered: { bg: '#dcfce7', text: '#166534', border: '#86efac' },
  cancelled: { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' },
};

/**
 * Purely presentational card for a single parcel (makes NO API calls).
 * Displays trackingId, destinationCity, weightKg, serviceType, status, and charge.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  // Look up badge colors for the current status, with safe fallback
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="card parcel-card">
      {/* Top row: tracking ID + express tag + status pill */}
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="parcel-tracking mono" translate="no">
            {trackingId}
          </span>
          {/* Show EXPRESS tag only when serviceType === 'express' */}
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>

        {/* Status pill styled dynamically from STATUS_COLORS */}
        <span
          className="status-pill"
          style={{
            backgroundColor: badgeStyle.bg,
            color: badgeStyle.text,
            borderColor: badgeStyle.border,
          }}
        >
          {status}
        </span>
      </div>

      {/* Key parcel details */}
      <dl className="parcel-details">
        <div className="parcel-detail-row">
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div className="parcel-detail-row">
          <dt>Weight</dt>
          <dd className="mono">{weightKg} kg</dd>
        </div>
        <div className="parcel-detail-row">
          <dt>Service</dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
        <div className="parcel-detail-row">
          <dt>Charge</dt>
          <dd className="mono">₹{new Intl.NumberFormat('en-IN').format(charge)}</dd>
        </div>
      </dl>

      {/* Cancel button appears ONLY when parcel status is 'booked' */}
      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            aria-label={`Cancel parcel ${trackingId}`}
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
