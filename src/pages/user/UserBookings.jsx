import { useState, useEffect } from 'react';
import { getMyBookings, cancelBooking } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlineX } from 'react-icons/hi';

export default function UserBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const { data } = await getMyBookings();
      setBookings(data.data);
    } catch (err) {
      /* handled by interceptor */
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking? Seats will be released.')) return;
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (err) {
      /* handled by interceptor */
    }
  };

  const statusBadge = (s) => {
    const c = s === 'confirmed' ? 'bg-success/20 text-success' : s === 'pending' ? 'bg-accent/20 text-accent' : 'bg-danger/20 text-danger';
    return <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c}`}>{s}</span>;
  };

  if (loading) return <Loader />;

  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
          <p className="text-gray-500">No bookings yet. Browse events and book tickets!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate text-lg">{b.eventId?.title || 'Event'}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-500">
                  <span>{b.numberOfTickets} ticket(s) {b.seats && b.seats.length > 0 && `(Seats: ${b.seats.join(', ')})`}</span>
                  <span className="text-green-600 font-semibold">₹{b.totalAmount}</span>
                  <span>{new Date(b.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {statusBadge(b.bookingStatus)}
                {b.bookingStatus === 'confirmed' && (
                  <button onClick={() => handleCancel(b._id)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold rounded-lg transition">
                    <HiOutlineX /> Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
