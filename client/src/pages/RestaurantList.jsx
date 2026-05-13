import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (cuisine) params.cuisine = cuisine;
      const { data } = await api.get('/restaurants', { params });
      setRestaurants(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRestaurants(); }, []);

  return (
    <div className="page">
      <h2>Restaurants</h2>
      <div className="flex-gap mt-2">
        <input
          placeholder="Search by name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 240 }}
        />
        <input
          placeholder="Filter by cuisine…"
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          style={{ maxWidth: 180 }}
        />
        <button className="btn btn-primary" onClick={fetchRestaurants}>Search</button>
      </div>

      {loading && <p className="mt-2 text-muted">Loading…</p>}
      {!loading && restaurants.length === 0 && <p className="mt-2 text-muted">No restaurants found.</p>}

      <div className="card-grid">
        {restaurants.map((r) => (
          <div className="card" key={r._id}>
            {r.image && (
              <img src={r.image} alt={r.name}
                style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6, marginBottom: '.75rem' }} />
            )}
            <h3>{r.name}</h3>
            <p><strong>Cuisine:</strong> {r.cuisine}</p>
            <p>{r.address}</p>
            {r.description && <p style={{ marginTop: '.5rem' }}>{r.description}</p>}
            <div className="flex-gap mt-2">
              <Link to={`/restaurants/${r._id}`} className="btn btn-secondary btn-sm">View Menu</Link>
              <Link to={`/book/${r._id}`} className="btn btn-primary btn-sm">Book Table</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
