import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page text-center">
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
        Book Your Perfect Table
      </h1>
      <p style={{ color: '#666', fontSize: '1.1rem', maxWidth: 600, margin: '0 auto 2rem' }}>
        Discover restaurants, pick a date and time, and let our AI recommend the perfect dishes for your mood.
      </p>
      <div className="flex-gap" style={{ justifyContent: 'center' }}>
        <Link to="/restaurants" className="btn btn-primary">Browse Restaurants</Link>
        {!user && <Link to="/register" className="btn btn-secondary">Get Started</Link>}
        {user?.role === 'customer' && <Link to="/my-bookings" className="btn btn-secondary">My Bookings</Link>}
        {user?.role === 'admin' && <Link to="/admin" className="btn btn-secondary">Admin Panel</Link>}
      </div>

      <div className="card-grid mt-3" style={{ maxWidth: 900, margin: '2rem auto 0' }}>
        {[
          { title: 'Search & Discover', body: 'Browse restaurants by cuisine and find the right vibe.' },
          { title: 'Real-time Availability', body: 'See which tables are open for your party size and preferred time.' },
          { title: 'AI Dish Recommendations', body: 'Tell us your mood and GPT-4o picks 3 dishes from the menu just for you.' },
        ].map((f) => (
          <div className="card" key={f.title}>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
