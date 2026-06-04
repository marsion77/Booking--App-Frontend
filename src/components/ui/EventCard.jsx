import { Link } from 'react-router-dom';
import { HiOutlineCalendar, HiOutlineLocationMarker, HiOutlineCurrencyRupee } from 'react-icons/hi';

export default function EventCard({ event }) {
  const imgSrc = event.image
    ? `${import.meta.env.VITE_API_URL?.replace('/api', '')}/uploads/${event.image}`
    : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80';

  return (
    <Link to={`/events/${event._id}`} className="group flex flex-col bg-surface rounded-2xl border border-white/10 shadow-lg hover:shadow-2xl hover:border-primary/40 transition-all duration-300 overflow-hidden relative">
      <div className="relative h-56 overflow-hidden bg-gray-900">
        <img src={imgSrc} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <span className="absolute top-4 right-4 z-20 text-[10px] px-3 py-1.5 rounded-full bg-[#12151D] text-white border border-white/15 font-bold shadow-md uppercase tracking-wider">
          {event.status || 'Approved'}
        </span>
      </div>
      
      <div className="p-6 flex-1 flex flex-col relative z-20">
        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors duration-300 mb-4 line-clamp-1">
          {event.title}
        </h3>
        
        <div className="space-y-3 mb-6 flex-1">
          <div className="flex items-center gap-3 text-sm text-gray-300">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary-light">
              <HiOutlineCalendar className="text-lg" />
            </div>
            <span>{new Date(event.eventDate).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-300">
            <div className="w-8 h-8 rounded-full bg-[#2B3144] flex items-center justify-center text-gray-300 border border-white/5">
              <HiOutlineLocationMarker className="text-lg" />
            </div>
            <span className="truncate">{event.location}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-5 border-t border-white/5 mt-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-0.5">Ticket Price</span>
            <span className="flex items-center text-2xl font-black text-white">
              <HiOutlineCurrencyRupee className="text-gray-400 mr-0.5 text-xl" />
              {event.price}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-0.5">Availability</span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${event.availableSeats > 10 ? 'bg-success/15 text-success border border-success/30' : 'bg-red-500/15 text-danger border border-red-500/30'}`}>
              {event.availableSeats} Left
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
