import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Public
import Home from './pages/public/Home';
import EventDetail from './pages/public/EventDetail';

// Auth
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import VerifyOtp from './pages/auth/VerifyOtp';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyPasswordOtp from './pages/auth/VerifyPasswordOtp';
import ResetPassword from './pages/auth/ResetPassword';

// Admin
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOrganizers from './pages/admin/AdminOrganizers';
import AdminEvents from './pages/admin/AdminEvents';

// Organizer
import OrganizerOverview from './pages/organizer/OrganizerOverview';
import OrganizerEvents from './pages/organizer/OrganizerEvents';
import EventForm from './pages/organizer/EventForm';
import OrganizerBookings from './pages/organizer/OrganizerBookings';

// User
import UserOverview from './pages/user/UserOverview';
import UserBookings from './pages/user/UserBookings';

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/events/:id" element={<EventDetail />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-password-otp" element={<VerifyPasswordOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin Dashboard */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="organizers" element={<AdminOrganizers />} />
          <Route path="events" element={<AdminEvents />} />
        </Route>

        {/* Organizer Dashboard */}
        <Route path="/organizer" element={<ProtectedRoute roles={['organizer']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<OrganizerOverview />} />
          <Route path="events" element={<OrganizerEvents />} />
          <Route path="create-event" element={<EventForm />} />
          <Route path="edit-event/:id" element={<EventForm />} />
          <Route path="bookings" element={<OrganizerBookings />} />
        </Route>

        {/* User Dashboard */}
        <Route path="/user" element={<ProtectedRoute roles={['user']}><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<UserOverview />} />
          <Route path="bookings" element={<UserBookings />} />
        </Route>
      </Routes>
    </>
  );
}
