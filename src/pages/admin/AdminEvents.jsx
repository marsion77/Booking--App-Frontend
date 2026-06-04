import { useState, useEffect } from 'react';
import { getAllEvents, approveEvent, rejectEvent } from '../../services/eventService';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlineCheck, HiOutlineX } from 'react-icons/hi';

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try { const { data } = await getAllEvents(filter); setEvents(data.data); }
    catch (err) { /* handled */ }
    setLoading(false);
  };

  useEffect(() => { setLoading(true); fetchEvents(); }, [filter]);

  const handleApprove = async (id) => {
    try { await approveEvent(id); toast.success('Event approved'); fetchEvents(); }
    catch (err) { /* handled */ }
  };

  const handleReject = async (id) => {
    try { await rejectEvent(id); toast.success('Event rejected'); fetchEvents(); }
    catch (err) { /* handled */ }
  };

  const statusBadge = (s) => {
    const c = s === 'approved' ? 'bg-success/20 text-success' : s === 'pending' ? 'bg-accent/20 text-accent' : 'bg-danger/20 text-danger';
    return <span className={`text-xs px-2 py-0.5 rounded-full ${c}`}>{s}</span>;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">All Events</h1>
        <div className="flex gap-2">
          {['', 'pending', 'approved', 'rejected'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition ${filter === f ? 'bg-primary/20 border-primary text-primary-light' : 'border-white/10 text-gray-400 hover:text-white'}`}>
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? <Loader /> : (
        <div className="bg-surface border border-white/10 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10 text-left text-gray-400">
              <th className="px-5 py-3">Title</th><th className="px-5 py-3">Organizer</th><th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Price</th><th className="px-5 py-3">Seats</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th>
            </tr></thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-medium text-white">{ev.title}</td>
                  <td className="px-5 py-3 text-gray-400">{ev.organizerId?.name || '-'}</td>
                  <td className="px-5 py-3 text-gray-400">{new Date(ev.eventDate).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-success">₹{ev.price}</td>
                  <td className="px-5 py-3 text-gray-400">{ev.availableSeats}/{ev.totalSeats}</td>
                  <td className="px-5 py-3">{statusBadge(ev.status)}</td>
                  <td className="px-5 py-3">
                    {ev.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleApprove(ev._id)} className="p-1.5 bg-success/20 text-success rounded-lg hover:bg-success/30 transition"><HiOutlineCheck /></button>
                        <button onClick={() => handleReject(ev._id)} className="p-1.5 bg-danger/20 text-danger rounded-lg hover:bg-danger/30 transition"><HiOutlineX /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && <p className="text-center text-gray-500 py-8">No events found.</p>}
        </div>
      )}
    </div>
  );
}
