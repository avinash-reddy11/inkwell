import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">Inkwell</Link>
        <nav className="nav-links">
          {user ? (
            <>
              <Link to="/new">Write</Link>
              <span className="nav-user">{user.username}</span>
              <button onClick={logout} className="btn btn-ghost">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/signup" className="btn">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}