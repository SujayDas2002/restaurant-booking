import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

export default function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/restaurants/${id}`),
      api.get('/menu-items', { params: { restaurant: id } }),
    ]).then(([rRes, mRes]) => {
      setRestaurant(rRes.data);
      setMenuItems(mRes.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page">Loading…</div>;
  if (!restaurant) return <div className="page">Restaurant not found.</div>;

  const grouped = menuItems.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {});

  return (
    <div className="page">
      <h2>{restaurant.name}</h2>
      <p className="text-muted">{restaurant.cuisine} · {restaurant.address}</p>
      {restaurant.description && <p className="mt-1">{restaurant.description}</p>}

      <div className="flex-gap mt-2">
        <Link to={`/book/${restaurant._id}`} className="btn btn-primary">Book a Table</Link>
      </div>

      <h3 className="mt-3">Menu</h3>
      {menuItems.length === 0 && <p className="text-muted mt-1">No menu items yet.</p>}
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="mt-2">
          <h4 style={{ color: '#e94560', marginBottom: '.5rem' }}>{category}</h4>
          <div className="card-grid">
            {items.map((item) => (
              <div className="card" key={item._id}>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <p style={{ fontWeight: 700, marginTop: '.5rem' }}>${item.price.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
