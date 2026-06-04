import { useState, useEffect } from 'react';
import { getUserDashboard } from '../../services/adminService';
import { getApprovedEvents } from '../../services/eventService';
import EventCard from '../../components/ui/EventCard';
import StatCard from '../../components/ui/StatCard';
import Loader from '../../components/ui/Loader';
import { HiOutlineTicket, HiOutlineCurrencyRupee, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';

export default function UserOverview() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, eventsRes] = await Promise.all([
          getUserDashboard(),
          getApprovedEvents()
        ]);
        setStats(statsRes.data.data);
        setEvents(eventsRes.data.data);
      }
      catch (err) { /* handled */ }
      setLoading(false);
    })();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-8 text-white">
      <div>
        <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard icon={<HiOutlineTicket />} label="Total Bookings" value={stats?.totalBookings || 0} color="primary" />
          <StatCard icon={<HiOutlineCheck />} label="Confirmed" value={stats?.confirmedBookings || 0} color="success" />
          <StatCard icon={<HiOutlineX />} label="Cancelled" value={stats?.cancelledBookings || 0} color="danger" />
          <StatCard icon={<HiOutlineCurrencyRupee />} label="Total Spent" value={`₹${stats?.totalSpent || 0}`} color="accent" />
        </div>
      </div>

      <div className="border-t border-white/10 pt-8">
        <h2 className="text-xl font-bold mb-5 flex items-center gap-3">
          <span className="w-6 h-1 bg-primary rounded-full"></span>
          Book New Tickets
        </h2>
        {events.length === 0 ? (
          <p className="text-gray-400 text-sm">No approved events available for booking at the moment.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.slice(0, 6).map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
