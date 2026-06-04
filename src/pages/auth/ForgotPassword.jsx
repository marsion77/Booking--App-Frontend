import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../../services/authService';
import toast from 'react-hot-toast';
import { HiOutlineMail } from 'react-icons/hi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await forgotPassword({ email });
      toast.success('Password reset OTP sent! Check your inbox.');
      navigate('/verify-password-otp', { state: { userId: data.data.userId, email: data.data.email } });
    } catch (err) {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#12151D] p-4 text-white">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5 border border-primary/20">
              <HiOutlineMail className="text-primary-light text-3xl" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Forgot Password</h1>
            <p className="text-gray-400 text-sm">Enter your email to receive a reset OTP</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-md placeholder-gray-500" placeholder="you@example.com" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 mt-4 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors shadow-lg shadow-primary/25 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        </div>
        <div className="bg-[#1C212E] py-5 text-center border-t border-white/5">
          <p className="text-sm text-gray-400">
            Remembered your password? <Link to="/login" className="text-primary-light font-semibold hover:text-primary transition-colors ml-1">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
