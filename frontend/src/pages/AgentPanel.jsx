/**
 * Lazy-loaded Agent Panel page.
 * Exported as default so React.lazy(() => import('./pages/AgentPanel')) works seamlessly.
 */
export default function AgentPanel() {
  return (
    <section className="page-section">
      <div className="page-header">
        <h1>Agent Panel</h1>
        <p className="muted-text">
          Restricted operations workspace for dispatch agents.
        </p>
      </div>

      <div className="card panel-card">
        <h2>Parcel Status Updates</h2>
        <p className="muted-text">
          Placeholder section for updating parcel delivery stages (booked to in-transit to
          out-for-delivery to delivered) and managing hub operational availability.
        </p>
      </div>
    </section>
  );
}
