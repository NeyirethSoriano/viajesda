import { Link } from 'react-router-dom'

export default function TopNav({ user, onLogout }) {
  const role = user?.profile?.role || 'cliente'

  return (
    <header className="mb-6 flex flex-col gap-4 rounded-[2rem] border border-slate-200/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Agencia premium</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Bienvenido, {user?.first_name || user?.username || 'Viajero'}</h1>
        <p className="mt-1 text-sm text-slate-500">Tu agencia de vuelos de confianza</p>
        <p className="text-sm font-medium text-slate-600">Rol: {role}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/dashboard"
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
        >
          Inicio
        </Link>
        {role === 'admin' && (
          <Link
            to="/audit-logs"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
          >
            Registros
          </Link>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="rounded-2xl bg-gradient-to-r from-cyan-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  )
}
