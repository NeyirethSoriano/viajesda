import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()
  const { addNotification } = useNotification()

  useEffect(() => {
    const savedUsername = localStorage.getItem('rememberedUsername')
    if (savedUsername) {
      setUsername(savedUsername)
      setRememberMe(true)
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(username, password)
      if (rememberMe) {
        localStorage.setItem('rememberedUsername', username)
      } else {
        localStorage.removeItem('rememberedUsername')
      }
      addNotification('Inicio de sesión exitoso.', 'success')
      navigate('/dashboard')
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.response?.data || err.message
      const message = typeof detail === 'string' ? detail : 'Credenciales inválidas. Intenta de nuevo.'
      setError(message)
      addNotification(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6 mt-10 space-y-6">
      <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br from-slate-950 via-cyan-700 to-indigo-700 p-8 text-white shadow-[0_30px_80px_rgba(15,23,42,0.20)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-100/90">Agencia premium</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Tu próxima aventura comienza aquí</h1>
            <p className="mt-4 text-lg text-slate-100/90">Reserva vuelos, descubre destinos exclusivos y gestiona cada detalle con una experiencia elegante y sencilla.</p>
          </div>
          <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <svg viewBox="0 0 120 120" className="h-28 w-28 text-cyan-100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 90L42 60L96 60L104 50L86 44L104 38L96 28L42 28L16 0" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M32 58L44 72L68 64" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur">
        <h2 className="mb-2 text-3xl font-bold text-slate-900">Iniciar sesión</h2>
        <p className="mb-6 text-slate-500">Accede a tu cuenta para gestionar tus vuelos y reservas.</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700">Usuario</label>
            <input
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">Contraseña</label>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              required
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-cyan-600"
              />
              Recuérdame
            </label>
            <div className="flex flex-wrap gap-4 text-sm">
              <Link to="/register" className="font-semibold text-cyan-600 hover:text-cyan-500">
                Crear cuenta
              </Link>
              <Link to="/password-reset" className="font-semibold text-cyan-600 hover:text-cyan-500">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-3xl bg-slate-900 px-5 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Iniciando sesión...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  )
}
