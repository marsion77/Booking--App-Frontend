import { useState, useEffect } from 'react';
import { getOrganizers, createOrganizer, deleteOrganizer } from '../../services/adminService';
import Modal from '../../components/ui/Modal';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlinePlusCircle, HiOutlineTrash } from 'react-icons/hi';

export default function AdminOrganizers() {
  const [organizers, setOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchOrganizers = async () => {
    try { const { data } = await getOrganizers(); setOrganizers(data.data); }
    catch (err) { /* handled */ }
    setLoading(false);
  };

  useEffect(() => { fetchOrganizers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createOrganizer(form);
      const organizerData = res.data.data;
      if (organizerData.emailSent === false) {
        toast.success('Organizer created, but email failed to send.');
        alert(`Email delivery failed! Reason:\n${organizerData.emailError || 'Unknown Error'}\n\nPlease copy and share this invitation link with the organizer manually:\n\n${organizerData.invitationLink}`);
      } else {
        toast.success('Organizer created! Invitation email sent.');
      }
      setShowModal(false);
      setForm({ name: '', email: '' });
      fetchOrganizers();
    } catch (err) { /* handled */ }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this organizer?')) return;
    try {
      await deleteOrganizer(id);
      toast.success('Organizer deleted.');
      setOrganizers(organizers.filter(o => o._id !== id));
    } catch (err) { /* handled */ }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (loading) return <Loader />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Organizers</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm rounded-lg transition">
          <HiOutlinePlusCircle className="text-lg" /> Add Organizer
        </button>
      </div>

      <div className="bg-surface border border-white/10 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-white/10 text-left text-gray-400">
            <th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Phone</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Actions</th>
          </tr></thead>
          <tbody>
            {organizers.map((o) => (
              <tr key={o._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                <td className="px-5 py-3 font-medium text-white">{o.name}</td>
                <td className="px-5 py-3 text-gray-400">{o.email}</td>
                <td className="px-5 py-3 text-gray-400">{o.phone || 'N/A'}</td>
                <td className="px-5 py-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-5 py-3">
                  <button onClick={() => handleDelete(o._id)} className="text-danger hover:text-red-400 transition"><HiOutlineTrash className="text-lg" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {organizers.length === 0 && <p className="text-center text-gray-500 py-8">No organizers found.</p>}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Organizer">
        <form onSubmit={handleCreate} className="space-y-4">
          {[['Name', 'name', 'text'], ['Email', 'email', 'email']].map(([label, key, type]) => (
            <div key={key}>
              <label className="block text-sm text-gray-400 mb-1">{label}</label>
              <input type={type} required value={form[key] || ''} onChange={set(key)}
                className="w-full px-4 py-2.5 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" />
            </div>
          ))}
          <button type="submit" disabled={submitting} className="w-full py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg transition disabled:opacity-50">
            {submitting ? 'Creating...' : 'Create Organizer'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
