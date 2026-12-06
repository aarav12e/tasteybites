export default function RootLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
      <div className="skeleton h-12 w-2/3" />
      <div className="skeleton h-64 w-full rounded-box" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="skeleton h-72 w-full rounded-box" />
        <div className="skeleton h-72 w-full rounded-box" />
        <div className="skeleton h-72 w-full rounded-box" />
        <div className="skeleton h-72 w-full rounded-box" />
      </div>
    </div>
  );
}
