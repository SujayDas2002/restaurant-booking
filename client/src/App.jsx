import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RestaurantList from './pages/RestaurantList';
import RestaurantDetail from './pages/RestaurantDetail';
import BookingForm from './pages/BookingForm';
import MyBookings from './pages/MyBookings';
import Dashboard from './pages/admin/Dashboard';
import ManageRestaurants from './pages/admin/ManageRestaurants';
import ManageTables from './pages/admin/ManageTables';
import ManageMenuItems from './pages/admin/ManageMenuItems';
import ManageBookings from './pages/admin/ManageBookings';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/restaurants" element={<RestaurantList />} />
        <Route path="/restaurants/:id" element={<RestaurantDetail />} />

        {/* Customer routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute role="customer" />}>
            <Route path="/book/:restaurantId" element={<BookingForm />} />
            <Route path="/my-bookings" element={<MyBookings />} />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute role="admin" />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/restaurants" element={<ManageRestaurants />} />
            <Route path="/admin/tables" element={<ManageTables />} />
            <Route path="/admin/menu-items" element={<ManageMenuItems />} />
            <Route path="/admin/bookings" element={<ManageBookings />} />
          </Route>
        </Route>

        <Route path="*" element={<div className="page text-center"><h2>404 — Page not found</h2></div>} />
      </Routes>
    </>
  );
}
