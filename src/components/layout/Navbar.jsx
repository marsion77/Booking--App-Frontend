import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiOutlineTicket, HiOutlineLogout, HiOutlineLogin, HiOutlineViewGrid } from 'react-icons/hi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'organizer' ? '/organizer' : '/user';

  return (
    <nav className="sticky top-0 z-50 bg-[#1F2533] border-b border-white/10 h-16 flex items-center shadow-lg w-full text-white">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-white hover:text-primary transition-colors">
          <HiOutlineTicket className="text-primary text-3xl" />
          EventSphere
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="hidden sm:block px-3 py-2 text-sm font-medium text-gray-300 hover:text-primary transition-colors">Explore</Link>

          {user ? (
            <>
              <Link to={dashboardPath} className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#2B3144] hover:bg-[#3E455A] border border-white/10 rounded-lg transition-colors">
                <HiOutlineViewGrid className="text-lg text-primary" /> Dashboard
              </Link>
              <span className="hidden lg:block text-[10px] px-3 py-1.5 rounded-full bg-primary/10 text-primary-light border border-primary/20 uppercase tracking-widest font-bold">
                {user.role}
              </span>
              <button onClick={handleLogout} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-400 hover:text-white hover:bg-red-500 border border-transparent hover:border-red-500 rounded-lg transition-colors cursor-pointer">
                <HiOutlineLogout className="text-lg" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
                Login
              </Link>
              <Link to="/signup" className="px-5 py-2.5 text-sm font-medium bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors shadow-md">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
