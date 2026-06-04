import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifyPasswordOtp, resendPasswordOtp } from '../../services/authService';
import toast from 'react-hot-toast';
import { HiOutlineShieldCheck } from 'react-icons/hi';

export default function VerifyPasswordOtp() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const location = useLocation();
  const navigate = useNavigate();
  const { userId, email } = location.state || {};

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!userId) return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#12151D] text-white">
      <p className="text-gray-400">No user data found. Please <a href="/forgot-password" className="text-primary underline">request a new reset link</a>.</p>
    </div>
  );

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await verifyPasswordOtp({ userId, otp });
      toast.success('OTP verified!');
      navigate(`/reset-password?token=${data.data.resetToken}&email=${encodeURIComponent(email)}`);
    } catch (err) {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0) return;
    try {
      await resendPasswordOtp({ userId });
      toast.success('OTP resent to your email.');
      setTimeLeft(300);
    } catch (err) {
      // handled by interceptor
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#12151D] p-4 text-white">
      <div className="w-full max-w-md bg-surface rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5 border border-primary/20">
              <HiOutlineShieldCheck className="text-primary-light text-3xl" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Verify OTP</h1>
            <p className="text-gray-400 text-sm">We sent a 6-digit OTP to <span className="text-primary-light font-semibold">{email}</span></p>
          </div>
          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 text-center">Enter OTP</label>
              <input type="text" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-4 bg-surface-light border border-white/10 rounded-lg text-white text-center text-3xl tracking-[0.5em] font-extrabold focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-md placeholder-gray-500" placeholder="------" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 mt-4 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors shadow-lg shadow-primary/25 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer">
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        </div>
        <div className="bg-[#1C212E] py-5 text-center border-t border-white/5">
          <p className="text-sm text-gray-400">
            Didn't receive OTP?{' '}
            <button type="button" onClick={handleResend} disabled={timeLeft > 0} 
              className={`font-semibold hover:underline cursor-pointer ${timeLeft > 0 ? 'text-gray-650 cursor-not-allowed' : 'text-primary-light'}`}>
              Resend {timeLeft > 0 && `(${formatTime(timeLeft)})`}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
