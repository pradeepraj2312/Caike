import { Link } from "react-router-dom";
import "../styles/AuthPage.css";
import "../styles/NotFoundPage.css";

export function NotFoundPage() {
  return (
    <div className="auth-wrap">
      <section className="panel stack">
        <h1>Page not found</h1>
        <p>The page you requested does not exist.</p>
        <Link className="btn" to="/">
          Go home
        </Link>
      </section>
    </div>
  );
}
