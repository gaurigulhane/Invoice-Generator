import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="auth-screen">
    <div className="auth-card">
      <h1>404</h1>
      <p className="auth-card__subtitle">The page you are looking for does not exist.</p>
      <Link to="/" className="button button--full">
        Back to dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;

