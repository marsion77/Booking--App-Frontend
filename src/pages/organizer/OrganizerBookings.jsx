import { useState, useEffect } from 'react';
import { getOrganizerBookings } from '../../services/bookingService';
import Loader from '../../components/ui/Loader';

export default function OrganizerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const { data } = await getOrganizerBookings(); setBookings(data.data); }
      catch (err) { /* handled */ }
      setLoading(false);
    })();
  }, []);

  const statusBadge = (s) => {
    const c = s === 'confirmed' ? 'bg-success/20 text-success' : s === 'pending' ? 'bg-accent/20 text-accent' : 'bg-danger/20 text-danger';
    return <span className={`text-xs px-2 py-0.5 rounded-full ${c}`}>{s}</span>;
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Bookings for My Events</h1>
      <div className="bg-surface border border-white/10 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-white/10 text-left text-gray-400">
            <th className="px-5 py-3">Event</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Email</th>
            <th className="px-5 py-3">Tickets</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th>
          </tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                <td className="px-5 py-3 font-medium text-white">{b.eventId?.title || '-'}</td>
                <td className="px-5 py-3 text-gray-300">{b.userId?.name || '-'}</td>
                <td className="px-5 py-3 text-gray-400">{b.userId?.email || '-'}</td>
                <td className="px-5 py-3 text-gray-300">{b.numberOfTickets}</td>
                <td className="px-5 py-3 text-success">₹{b.totalAmount}</td>
                <td className="px-5 py-3">{statusBadge(b.bookingStatus)}</td>
                <td className="px-5 py-3 text-gray-500">{new Date(b.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length === 0 && <p className="text-center text-gray-500 py-8">No bookings yet.</p>}
      </div>
    </div>
  );
}
