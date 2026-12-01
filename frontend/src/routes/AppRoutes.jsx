import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import UserLayout from '../layouts/UserLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminProtectedRoute from './AdminProtectedRoute.jsx';

import Home from '../pages/public/Home.jsx';
import About from '../pages/public/About.jsx';
import Contact from '../pages/public/Contact.jsx';
import Rooms from '../pages/public/Rooms.jsx';
import RoomDetails from '../pages/public/RoomDetails.jsx';
import Facilities from '../pages/public/Facilities.jsx';
import Register from '../pages/public/Register.jsx';
import Login from '../pages/public/Login.jsx';
import NotFound from '../pages/public/NotFound.jsx';

import Booking from '../pages/user/Booking.jsx';
import MyBookings from '../pages/user/MyBookings.jsx';
import Profile from '../pages/user/Profile.jsx';

import AdminLogin from '../pages/admin/AdminLogin.jsx';
import Dashboard from '../pages/admin/Dashboard.jsx';
import ManageUsers from '../pages/admin/ManageUsers.jsx';
import ManageRooms from '../pages/admin/ManageRooms.jsx';
import ManageBookings from '../pages/admin/ManageBookings.jsx';
import ManageFacilities from '../pages/admin/ManageFacilities.jsx';
import ManageContacts from '../pages/admin/ManageContacts.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/rooms/:id" element={<RoomDetails />} />
        <Route path="/facilities" element={<Facilities />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<UserLayout />}>
            <Route path="/booking/:roomId" element={<Booking />} />
            <Route path="/my-bookings" element={<MyBookings />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="rooms" element={<ManageRooms />} />
          <Route path="bookings" element={<ManageBookings />} />
          <Route path="facilities" element={<ManageFacilities />} />
          <Route path="contacts" element={<ManageContacts />} />
        </Route>
      </Route>
    </Routes>
  );
}
