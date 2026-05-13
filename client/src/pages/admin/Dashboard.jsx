import { Link } from 'react-router-dom';

const links = [
  { to: '/admin/restaurants', label: 'Manage Restaurants', desc: 'Add, edit, or delete restaurants.' },
  { to: '/admin/tables',      label: 'Manage Tables',      desc: 'Define tables, capacity, and time slots.' },
  { to: '/admin/menu-items',  label: 'Manage Menu Items',  desc: 'Add dishes, categories, and prices.' },
  { to: '/admin/bookings',    label: 'Manage Bookings',    desc: 'Confirm or cancel customer bookings.' },
];

export default function Dashboard() {
  return (
    <div className="page">
      <h2>Admin Dashboard</h2>
      <div className="card-grid mt-2">
        {links.map((l) => (
          <Link to={l.to} key={l.to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer' }}>
              <h3 style={{ color: '#e94560' }}>{l.label}</h3>
              <p>{l.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
