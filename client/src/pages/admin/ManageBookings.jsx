import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () =>
    api.get('/bookings').then((r) => setBookings(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    setError('');
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status } : b)));
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <h2>All Bookings</h2>
      {error && <p className="error mt-1">{error}</p>}
      <table style={{ marginTop: '1rem' }}>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Restaurant</th>
            <th>Table</th>
            <th>Date</th>
            <th>Time</th>
            <th>Party</th>
            <th>Status</th>
            <th>AI Recs</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>
                <div>{b.customer?.name}</div>
                <div className="text-muted">{b.customer?.email}</div>
              </td>
              <td>{b.restaurant?.name}</td>
              <td>{b.table?.tableNumber}</td>
              <td>{b.date}</td>
              <td>{b.time}</td>
              <td>{b.partySize}</td>
              <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
              <td style={{ maxWidth: 200 }}>
                {b.aiRecommendations?.length > 0 ? (
                  <ul style={{ paddingLeft: '1rem', fontSize: '.8rem' }}>
                    {b.aiRecommendations.map((r, i) => (
                      <li key={i}><strong>{r.dish}</strong></li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </td>
              <td>
                <div className="flex-gap">
                  {b.status !== 'confirmed' && b.status !== 'cancelled' && (
                    <button className="btn btn-success btn-sm" onClick={() => updateStatus(b._id, 'confirmed')}>
                      Confirm
                    </button>
                  )}
                  {b.status !== 'cancelled' && (
                    <button className="btn btn-danger btn-sm" onClick={() => updateStatus(b._id, 'cancelled')}>
                      Cancel
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
