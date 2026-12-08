import { Link } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

function NotFound() {
  return (
    <Card title="404 — Page Not Found" subtitle="The requested route does not exist.">
      <div className="stack-md">
        <p className="text-muted">
          Check the URL or return to the main pages using the navigation links below.
        </p>
        <div className="flex-row">
          <Link to="/">
            <Button variant="primary">Go to Home</Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary">Open Dashboard</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default NotFound;
