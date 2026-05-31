export default function StatsCard({ label, value, icon: Icon, gradient }) {
  return <div className={`rounded-xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg`}><div className="mb-4 flex justify-between"><p className="text-sm font-medium text-white/80">{label}</p><Icon size={20} /></div><p className="text-3xl font-bold">{value}</p></div>;
}
