export default function StatCard({ icon, label, value, color = 'primary' }) {
  const colors = {
    primary: 'bg-indigo-50 text-primary',
    secondary: 'bg-sky-50 text-sky-600',
    accent: 'bg-rose-50 text-rose-600',
    success: 'bg-green-50 text-green-600',
    danger: 'bg-red-50 text-red-600',
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 transition hover:shadow-md flex items-center gap-4">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
    </div>
  );
}
