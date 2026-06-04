import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyEvents, deleteEvent } from '../../services/eventService';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlineTrash, HiOutlinePencil, HiOutlinePlusCircle } from 'react-icons/hi';

export default function OrganizerEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try { const { data } = await getMyEvents(); setEvents(data.data); }
    catch (err) { /* handled */ }
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this event permanently?')) return;
    try { await deleteEvent(id); toast.success('Event deleted'); setEvents(events.filter(e => e._id !== id)); }
    catch (err) { /* handled */ }
  };

  const statusBadge = (s) => {
    const c = s === 'approved' ? 'bg-success/20 text-success' : s === 'pending' ? 'bg-accent/20 text-accent' : 'bg-danger/20 text-danger';
    return <span className={`text-xs px-2 py-0.5 rounded-full ${c}`}>{s}</span>;
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Events</h1>
        <Link to="/organizer/create-event" className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm rounded-lg transition">
          <HiOutlinePlusCircle className="text-lg" /> Create Event
        </Link>
      </div>

      <div className="bg-surface border border-white/10 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-white/10 text-left text-gray-400">
            <th className="px-5 py-3">Title</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Price</th>
            <th className="px-5 py-3">Seats</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th>
          </tr></thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                <td className="px-5 py-3 font-medium text-white">{ev.title}</td>
                <td className="px-5 py-3 text-gray-400">{new Date(ev.eventDate).toLocaleDateString()}</td>
                <td className="px-5 py-3 text-success">₹{ev.price}</td>
                <td className="px-5 py-3 text-gray-400">{ev.availableSeats}/{ev.totalSeats}</td>
                <td className="px-5 py-3">{statusBadge(ev.status)}</td>
                <td className="px-5 py-3">
                  <div className="flex gap-2">
                    <Link to={`/organizer/edit-event/${ev._id}`} className="p-1.5 bg-primary/20 text-primary-light rounded-lg hover:bg-primary/30 transition"><HiOutlinePencil /></Link>
                    <button onClick={() => handleDelete(ev._id)} className="p-1.5 bg-danger/20 text-danger rounded-lg hover:bg-danger/30 transition"><HiOutlineTrash /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && <p className="text-center text-gray-500 py-8">No events yet. Create your first event!</p>}
      </div>
    </div>
  );
}
