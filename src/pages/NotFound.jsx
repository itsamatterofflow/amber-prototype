import { Link } from 'react-router';

export default function NotFound() {
  return (
    <main id="main" className="placeholder-page">
      <h1>This page isn&rsquo;t here</h1>
      <p>
        It may have moved. <Link to="/workspaces">Go to your workspaces</Link>
      </p>
    </main>
  );
}
