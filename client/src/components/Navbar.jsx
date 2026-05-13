import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav>
      <Link to="/" className="brand">TableBook</Link>
      <ul>
        <li><Link to="/restaurants">Restaurants</Link></li>
        {!user && <li><Link to="/login">Login</Link></li>}
        {!user && <li><Link to="/register">Register</Link></li>}
        {user?.role === 'customer' && <li><Link to="/my-bookings">My Bookings</Link></li>}
        {user?.role === 'admin' && <li><Link to="/admin">Admin</Link></li>}
        {user && (
          <li>
            <button onClick={handleLogout}>Logout ({user.name})</button>
          </li>
        )}
      </ul>
    </nav>
  );
}
