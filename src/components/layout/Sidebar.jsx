import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineViewGrid, HiOutlineUsers, HiOutlineCalendar,
  HiOutlineTicket, HiOutlineCurrencyRupee, HiOutlinePlusCircle,
  HiOutlineClipboardList, HiOutlineUserGroup,
} from 'react-icons/hi';

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
    isActive 
      ? 'bg-primary text-white shadow-lg shadow-primary/10' 
      : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
  }`;

export default function Sidebar({ setIsSidebarOpen }) {
  const { user } = useAuth();

  const adminLinks = [
    { to: '/admin', icon: <HiOutlineViewGrid />, label: 'Overview', end: true },
    { to: '/admin/users', icon: <HiOutlineUsers />, label: 'Users' },
    { to: '/admin/organizers', icon: <HiOutlineUserGroup />, label: 'Organizers' },
    { to: '/admin/events', icon: <HiOutlineCalendar />, label: 'Events' },
  ];

  const organizerLinks = [
    { to: '/organizer', icon: <HiOutlineViewGrid />, label: 'Overview', end: true },
    { to: '/organizer/events', icon: <HiOutlineCalendar />, label: 'My Events' },
    { to: '/organizer/create-event', icon: <HiOutlinePlusCircle />, label: 'Create Event' },
    { to: '/organizer/bookings', icon: <HiOutlineClipboardList />, label: 'Bookings' },
  ];

  const userLinks = [
    { to: '/user', icon: <HiOutlineViewGrid />, label: 'Overview', end: true },
    { to: '/user/bookings', icon: <HiOutlineTicket />, label: 'My Bookings' },
  ];

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'organizer' ? organizerLinks : userLinks;

  return (
    <aside className="flex flex-col w-64 h-full bg-[#1F2533] border-r border-white/10 p-5 gap-2 overflow-y-auto z-40">
      <div className="mb-6 px-2 mt-2 border-b border-white/5 pb-4">
        <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-1">Welcome Back</p>
        <p className="text-base font-bold text-white capitalize">{user?.name}</p>
        <p className="text-xs text-gray-400 truncate mt-1">{user?.email}</p>
      </div>
      <div className="space-y-1.5">
        {links.map((link) => (
          <NavLink 
            key={link.to} 
            to={link.to} 
            end={link.end} 
            className={linkClass}
            onClick={() => setIsSidebarOpen && setIsSidebarOpen(false)}
          >
            <span className="text-xl">{link.icon}</span> 
            {link.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
