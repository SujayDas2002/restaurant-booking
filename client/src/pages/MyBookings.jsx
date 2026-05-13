import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/mine').then((r) => setBookings(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <h2>My Bookings</h2>
      {bookings.length === 0 && <p className="text-muted mt-2">No bookings yet.</p>}
      <div className="card-grid">
        {bookings.map((b) => (
          <div className="card" key={b._id}>
            <h3>{b.restaurant?.name}</h3>
            <p>{b.restaurant?.address}</p>
            <p className="mt-1">
              <strong>Date:</strong> {b.date} at {b.time}
            </p>
            <p><strong>Table:</strong> {b.table?.tableNumber} · {b.partySize} guests</p>
            <p>
              <strong>Status:</strong>{' '}
              <span className={`badge badge-${b.status}`}>{b.status}</span>
            </p>
            {b.aiRecommendations?.length > 0 && (
              <div className="ai-section mt-2">
                <h4>AI Dish Recommendations</h4>
                <ul>
                  {b.aiRecommendations.map((r, i) => (
                    <li key={i}><strong>{r.dish}</strong> — {r.reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
