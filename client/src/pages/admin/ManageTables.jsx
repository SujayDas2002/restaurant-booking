import { useEffect, useState } from 'react';
import api from '../../api/axios';

const emptyForm = { tableNumber: '', capacity: 2, timeSlots: '' };

export default function ManageTables() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/restaurants').then((r) => setRestaurants(r.data));
  }, []);

  const loadTables = (restaurantId) => {
    if (!restaurantId) return;
    api.get('/tables', { params: { restaurant: restaurantId } }).then((r) => setTables(r.data));
  };

  const onRestaurantChange = (e) => {
    setSelectedRestaurant(e.target.value);
    loadTables(e.target.value);
  };

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.name === 'capacity' ? Number(e.target.value) : e.target.value });

  const openAdd = () => { setForm(emptyForm); setEditing(null); setError(''); setShowModal(true); };
  const openEdit = (t) => {
    setForm({ tableNumber: t.tableNumber, capacity: t.capacity, timeSlots: t.timeSlots.join(', ') });
    setEditing(t._id);
    setError('');
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      restaurant: selectedRestaurant,
      timeSlots: form.timeSlots.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing) await api.put(`/tables/${editing}`, payload);
      else await api.post('/tables', payload);
      setShowModal(false);
      loadTables(selectedRestaurant);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this table?')) return;
    await api.delete(`/tables/${id}`);
    loadTables(selectedRestaurant);
  };

  return (
    <div className="page">
      <div className="section-header">
        <h2>Tables</h2>
        <button className="btn btn-primary" onClick={openAdd} disabled={!selectedRestaurant}>+ Add Table</button>
      </div>

      <div className="form-group" style={{ maxWidth: 320, marginBottom: '1.25rem' }}>
        <label>Select Restaurant</label>
        <select value={selectedRestaurant} onChange={onRestaurantChange}>
          <option value="">— choose a restaurant —</option>
          {restaurants.map((r) => <option key={r._id} value={r._id}>{r.name}</option>)}
        </select>
      </div>

      {selectedRestaurant && (
        <table>
          <thead>
            <tr><th>Table #</th><th>Capacity</th><th>Time Slots</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {tables.map((t) => (
              <tr key={t._id}>
                <td>{t.tableNumber}</td>
                <td>{t.capacity}</td>
                <td>{t.timeSlots.join(', ')}</td>
                <td>
                  <div className="flex-gap">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(t)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(t._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Table' : 'Add Table'}</h3>
            <form onSubmit={save}>
              <div className="form-group">
                <label>Table Number / Name</label>
                <input name="tableNumber" value={form.tableNumber} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label>Capacity</label>
                <input name="capacity" type="number" value={form.capacity} min={1} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label>Time Slots (comma-separated, e.g. 12:00, 13:30, 19:00)</label>
                <input name="timeSlots" value={form.timeSlots} onChange={onChange} placeholder="12:00, 13:30, 19:00" required />
              </div>
              {error && <p className="error">{error}</p>}
              <div className="flex-gap mt-1">
                <button className="btn btn-primary" type="submit">Save</button>
                <button className="btn btn-secondary" type="button" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
