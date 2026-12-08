import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import { getHealth } from '../services/itemService';
import { useApp } from '../hooks/useApp';
import placeholderVisual from '../assets/images/placeholder-visual.svg';

function Home() {
  const { appConfig } = useApp();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkBackendHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getHealth();
      setHealth(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    getHealth()
      .then((response) => {
        if (!cancelled) {
          setHealth(response.data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome to {appConfig.appName}</h1>
          <p className="page-subtitle">
            A modular, topic-independent full-stack starter built with React, Express, and Neon PostgreSQL.
          </p>
        </div>
        <Link to="/dashboard">
          <Button variant="primary">Open {appConfig.resourcePlural} Dashboard</Button>
        </Link>
      </div>

      <Card
        title="System Overview"
        subtitle="Customize this section with your assigned project summary and branding."
      >
        <div className="grid-cards" style={{ alignItems: 'center' }}>
          <div className="stack-md">
            <p className="text-muted">
              This starter includes a layered Express REST API, parameterized PostgreSQL queries,
              reusable UI primitives, and a generic CRUD dashboard ready to adapt to any topic.
            </p>
            <div className="flex-row">
              <Link to="/dashboard">
                <Button variant="primary" size="sm">
                  Manage {appConfig.resourcePlural}
                </Button>
              </Link>
              <Button variant="secondary" size="sm" onClick={checkBackendHealth}>
                Refresh API Status
              </Button>
            </div>
          </div>
          <div>
            <img src={placeholderVisual} alt="Generic application layout preview" />
          </div>
        </div>
      </Card>

      <div className="grid-cards">
        <Card title="API & Database Status" subtitle="Live check against /api/health">
          {loading ? (
            <Loading message="Checking backend connectivity..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={checkBackendHealth} />
          ) : (
            <div className="stack-md">
              <div className="flex-row">
                <span className="badge badge-active">API: {health?.server || 'up'}</span>
                <span
                  className={`badge ${
                    health?.database?.connected ? 'badge-active' : 'badge-pending'
                  }`}
                >
                  DB: {health?.database?.connected ? 'connected' : 'not connected'}
                </span>
              </div>
              <p className="text-sm text-muted" style={{ marginBottom: 0 }}>
                {health?.database?.message}
              </p>
            </div>
          )}
        </Card>

        <Card title="Quick Customization Guide" subtitle="Adapt in minutes">
          <ul className="text-sm text-muted" style={{ paddingLeft: '1.2rem', margin: 0 }}>
            <li>Update app title & labels in <code>src/context/AppContext.jsx</code></li>
            <li>Update database schema in <code>backend/src/database/initDB.js</code></li>
            <li>Adjust validation and SQL in <code>validators/</code> & <code>repositories/</code></li>
            <li>Add domain pages inside <code>src/pages/</code> and <code>src/routes/AppRoutes.jsx</code></li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default Home;
