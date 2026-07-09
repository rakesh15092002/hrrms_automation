export default function StatCard({ label, value }) {
  return (
    <div className="rounded-xl bg-gray-50 px-5 py-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}