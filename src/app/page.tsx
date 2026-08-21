export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-xl text-center space-y-4 bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">NewsPaper ePaper</h1>
        <p className="text-slate-600">
          Welcome to the NewsPaper ePaper digital reading platform.
        </p>
        <div className="pt-4 flex justify-center gap-4">
          <a
            href="/admin"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
          >
            Admin Dashboard
          </a>
        </div>
      </div>
    </main>
  );
}
