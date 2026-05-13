import { useEffect, useState } from 'react';
import api from '../../api/axios';

const empty = { name: '', address: '', cuisine: '', description: '', image: '' };

export default function ManageRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/restaurants').then((r) => setRestaurants(r.data));
  useEffect(() => { load(); }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openAdd = () => { setForm(empty); setEditing(null); setError(''); setShowModal(true); };
  const openEdit = (r) => { setForm({ name: r.name, address: r.address, cuisine: r.cuisine, description: r.description, image: r.image }); setEditing(r._id); setError(''); setShowModal(true); };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api.put(`/restaurants/${editing}`, form);
      else await api.post('/restaurants', form);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this restaurant?')) return;
    await api.delete(`/restaurants/${id}`);
    load();
  };

  return (
    <div className="page">
      <div className="section-header">
        <h2>Restaurants</h2>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Restaurant</button>
      </div>

      <table>
        <thead>
          <tr><th>Name</th><th>Cuisine</th><th>Address</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {restaurants.map((r) => (
            <tr key={r._id}>
              <td>{r.name}</td>
              <td>{r.cuisine}</td>
              <td>{r.address}</td>
              <td>
                <div className="flex-gap">
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(r._id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? 'Edit Restaurant' : 'Add Restaurant'}</h3>
            <form onSubmit={save}>
              {['name', 'address', 'cuisine', 'description', 'image'].map((f) => (
                <div className="form-group" key={f}>
                  <label style={{ textTransform: 'capitalize' }}>{f}</label>
                  <input name={f} value={form[f]} onChange={onChange} required={['name','address','cuisine'].includes(f)} />
                </div>
              ))}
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
