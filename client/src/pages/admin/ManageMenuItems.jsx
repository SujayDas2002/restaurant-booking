import { useEffect, useState } from 'react';
import api from '../../api/axios';

const emptyForm = { name: '', description: '', category: 'Main', price: '' };

export default function ManageMenuItems() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/restaurants').then((r) => setRestaurants(r.data));
  }, []);

  const loadItems = (restaurantId) => {
    if (!restaurantId) return;
    api.get('/menu-items', { params: { restaurant: restaurantId } }).then((r) => setItems(r.data));
  };

  const onRestaurantChange = (e) => {
    setSelectedRestaurant(e.target.value);
    loadItems(e.target.value);
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openAdd = () => { setForm(emptyForm); setEditing(null); setError(''); setShowModal(true); };
  const openEdit = (item) => {
    setForm({ name: item.name, description: item.description, category: item.category, price: item.price });
    setEditing(item._id);
    setError('');
    setShowModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    const payload = { ...form, price: Number(form.price), restaurant: selectedRestaurant };
    try {
      if (editing) await api.put(`/menu-items/${editing}`, payload);
      else await api.post('/menu-items', payload);
      setShowModal(false);
      loadItems(selectedRestaurant);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    await api.delete(`/menu-items/${id}`);
    loadItems(selectedRestaurant);
  };

  return (
    <div className="page">
      <div className="section-header">
        <h2>Menu Items</h2>
        <button className="btn btn-primary" onClick={openAdd} disabled={!selectedRestaurant}>+ Add Item</button>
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
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Description</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item._id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>${Number(item.price).toFixed(2)}</td>
                <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.description}</td>
                <td>
                  <div className="flex-gap">
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(item._id)}>Delete</button>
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
            <h3>{editing ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
            <form onSubmit={save}>
              <div className="form-group">
                <label>Name</label>
                <input name="name" value={form.name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input name="category" value={form.category} onChange={onChange} placeholder="Starter, Main, Dessert…" />
              </div>
              <div className="form-group">
                <label>Price ($)</label>
                <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={onChange} />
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
