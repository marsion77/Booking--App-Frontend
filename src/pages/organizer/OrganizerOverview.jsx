import { useState, useEffect } from 'react';
import { getOrganizerDashboard } from '../../services/adminService';
import StatCard from '../../components/ui/StatCard';
import Loader from '../../components/ui/Loader';
import { HiOutlineCalendar, HiOutlineTicket, HiOutlineCurrencyRupee, HiOutlineClock, HiOutlineCheck } from 'react-icons/hi';

export default function OrganizerOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const { data } = await getOrganizerDashboard(); setStats(data.data); }
      catch (err) { /* handled */ }
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Organizer Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <StatCard icon={<HiOutlineCalendar />} label="Total Events" value={stats?.totalEvents || 0} color="primary" />
        <StatCard icon={<HiOutlineCheck />} label="Approved Events" value={stats?.approvedEvents || 0} color="success" />
        <StatCard icon={<HiOutlineClock />} label="Pending Events" value={stats?.pendingEvents || 0} color="accent" />
        <StatCard icon={<HiOutlineTicket />} label="Total Bookings" value={stats?.totalBookings || 0} color="secondary" />
        <StatCard icon={<HiOutlineTicket />} label="Confirmed Bookings" value={stats?.confirmedBookings || 0} color="success" />
        <StatCard icon={<HiOutlineCurrencyRupee />} label="Total Revenue" value={`₹${stats?.totalRevenue || 0}`} color="accent" />
      </div>
    </div>
  );
}
