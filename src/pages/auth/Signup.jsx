import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../../services/authService';
import toast from 'react-hot-toast';
import { HiOutlineUserAdd, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await signup(form);
      toast.success(data.data.message);
      navigate('/verify-otp', { state: { userId: data.data.userId, email: form.email } });
    } catch (err) {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#12151D] p-4 text-white">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5 border border-primary/20">
              <HiOutlineUserAdd className="text-primary-light text-3xl" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Create Account</h1>
            <p className="text-gray-400 text-sm">Join EventSphere and explore amazing events</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
              <input type="text" required value={form.name} onChange={set('name')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-md placeholder-gray-500" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
              <input type="email" required value={form.email} onChange={set('email')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-md placeholder-gray-500" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Phone Number</label>
              <input type="tel" required value={form.phone} onChange={set('phone')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-md placeholder-gray-500" placeholder="9876543210" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} required minLength={6} value={form.password} onChange={set('password')}
                  className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-md pr-12 placeholder-gray-500" placeholder="Min 6 characters" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-1 cursor-pointer">
                  {showPassword ? <HiOutlineEyeOff size={20} /> : <HiOutlineEye size={20} />}
                </button>
              </div>
            </div>
            
            <button type="submit" disabled={loading}
              className="w-full py-3 mt-4 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors shadow-lg shadow-primary/25 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer">
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>
        </div>
        
        <div className="bg-[#1C212E] py-5 text-center border-t border-white/5">
          <p className="text-sm text-gray-400">
            Already have an account? <Link to="/login" className="text-primary-light font-semibold hover:text-primary transition-colors ml-1">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
