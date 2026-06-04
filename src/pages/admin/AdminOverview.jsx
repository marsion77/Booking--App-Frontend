import { useState, useEffect } from 'react';
import { getAdminDashboard } from '../../services/adminService';
import StatCard from '../../components/ui/StatCard';
import Loader from '../../components/ui/Loader';
import { HiOutlineUsers, HiOutlineUserGroup, HiOutlineCalendar, HiOutlineTicket, HiOutlineCurrencyRupee, HiOutlineClock } from 'react-icons/hi';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const { data } = await getAdminDashboard(); setStats(data.data); }
      catch (err) { /* handled */ }
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <StatCard icon={<HiOutlineUsers />} label="Total Users" value={stats?.totalUsers || 0} color="primary" />
        <StatCard icon={<HiOutlineUserGroup />} label="Total Organizers" value={stats?.totalOrganizers || 0} color="secondary" />
        <StatCard icon={<HiOutlineCalendar />} label="Total Events" value={stats?.totalEvents || 0} color="accent" />
        <StatCard icon={<HiOutlineClock />} label="Pending Events" value={stats?.pendingEvents || 0} color="danger" />
        <StatCard icon={<HiOutlineTicket />} label="Total Bookings" value={stats?.totalBookings || 0} color="success" />
        <StatCard icon={<HiOutlineCurrencyRupee />} label="Total Revenue" value={`₹${stats?.totalRevenue || 0}`} color="accent" />
      </div>
    </div>
  );
}
