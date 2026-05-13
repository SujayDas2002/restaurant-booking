import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const today = () => new Date().toISOString().split('T')[0];

export default function BookingForm() {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [form, setForm] = useState({ date: today(), time: '', partySize: 2, moodDescription: '' });
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    api.get(`/restaurants/${restaurantId}`).then((r) => setRestaurant(r.data));
  }, [restaurantId]);

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.name === 'partySize' ? Number(e.target.value) : e.target.value });

  const searchTables = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSelectedTable('');
    setSearched(true);
    try {
      const { data } = await api.get('/tables/available', {
        params: { restaurant: restaurantId, ...form },
      });
      setAvailableTables(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!selectedTable) { setError('Please select a table.'); return; }
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        restaurant: restaurantId,
        table: selectedTable,
        date: form.date,
        time: form.time,
        partySize: form.partySize,
        moodDescription: form.moodDescription,
      });
      setBooking(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (booking) {
    return (
      <div className="page" style={{ maxWidth: 600 }}>
        <div className="card">
          <h3 style={{ color: '#22c55e' }}>Booking Confirmed!</h3>
          <p className="mt-1"><strong>Date:</strong> {booking.date} at {booking.time}</p>
          <p><strong>Party size:</strong> {booking.partySize}</p>
          <p><strong>Status:</strong> <span className="badge badge-pending">{booking.status}</span></p>
          {booking.aiRecommendations?.length > 0 && (
            <div className="ai-section mt-2">
              <h4>AI Dish Recommendations for Your Mood</h4>
              <ul>
                {booking.aiRecommendations.map((r, i) => (
                  <li key={i}><strong>{r.dish}</strong> — {r.reason}</li>
                ))}
              </ul>
            </div>
          )}
          <button className="btn btn-secondary mt-2" onClick={() => navigate('/my-bookings')}>
            View My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <h2>Book a Table{restaurant ? ` at ${restaurant.name}` : ''}</h2>

      {/* Step 1: Search availability */}
      <div className="card mt-2">
        <h3>Step 1 — Find Available Tables</h3>
        <form onSubmit={searchTables} className="mt-2">
          <div className="flex-gap">
            <div className="form-group" style={{ flex: 1 }}>
              <label>Date</label>
              <input name="date" type="date" value={form.date} min={today()} onChange={onChange} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Time (HH:MM)</label>
              <input name="time" type="time" value={form.time} onChange={onChange} required />
            </div>
            <div className="form-group" style={{ width: 100 }}>
              <label>Party Size</label>
              <input name="partySize" type="number" value={form.partySize} min={1} onChange={onChange} required />
            </div>
          </div>
          <button className="btn btn-secondary mt-1" type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Check Availability'}
          </button>
        </form>
      </div>

      {/* Step 2: Pick table + mood */}
      {searched && (
        <div className="card mt-2">
          <h3>Step 2 — Select a Table &amp; Book</h3>
          {availableTables.length === 0 && (
            <p className="text-muted mt-1">No tables available for that date/time/party size. Try different options.</p>
          )}
          {availableTables.length > 0 && (
            <form onSubmit={submitBooking} className="mt-2">
              <div className="form-group">
                <label>Available Tables</label>
                <select value={selectedTable} onChange={(e) => setSelectedTable(e.target.value)} required>
                  <option value="">— select a table —</option>
                  {availableTables.map((t) => (
                    <option key={t._id} value={t._id}>
                      Table {t.tableNumber} · seats {t.capacity}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>What are you in the mood for? <span className="text-muted">(optional — AI will suggest dishes)</span></label>
                <textarea
                  name="moodDescription"
                  value={form.moodDescription}
                  onChange={onChange}
                  placeholder="e.g. Something light and seafood-based, or a hearty pasta…"
                />
              </div>
              {error && <p className="error">{error}</p>}
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'Booking…' : 'Confirm Booking'}
              </button>
            </form>
          )}
        </div>
      )}
      {error && !searched && <p className="error mt-1">{error}</p>}
    </div>
  );
}
