import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm_password: '', role: 'cliente' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()
  const { addNotification } = useNotification()

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    if (form.password !== form.confirm_password) {
      setError('Las contraseñas no coinciden.')
      return
    }

    try {
      setLoading(true)
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
      })
      setMessage('Registro exitoso. Redirigiendo al panel...')
      addNotification('Cuenta creada correctamente.', 'success')
      navigate('/dashboard')
    } catch (error) {
      const detail = error?.response?.data?.detail || error?.response?.data || error.message
      const message = typeof detail === 'string' ? detail : 'Error en el registro. Revisa los datos.'
      setError(message)
      addNotification(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl p-6 mt-10 space-y-6">
      <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br from-slate-950 via-cyan-700 to-indigo-700 p-8 text-white shadow-[0_30px_80px_rgba(15,23,42,0.20)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-100/90">Nueva cuenta</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Únete a una experiencia de viaje premium</h1>
            <p className="mt-3 text-lg text-slate-100/90">Crea tu cuenta para gestionar reservas, viajes y clientes desde una plataforma profesional.</p>
          </div>
          <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=240&q=80" alt="Vuelo" className="h-28 w-28 rounded-3xl object-cover" />
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur">
        <h2 className="mb-2 text-3xl font-bold text-slate-900">Crear cuenta</h2>
        <p className="mb-6 text-slate-500">Regístrate como cliente o agencia para comenzar a reservar vuelos.</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700">Usuario</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">Correo electrónico</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">Contraseña</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                required
                minLength={8}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700">Confirmar contraseña</label>
              <input
                type="password"
                name="confirm_password"
                value={form.confirm_password}
                onChange={handleChange}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                required
                minLength={8}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">Tipo de usuario</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="cliente">Cliente</option>
              <option value="agencia">Agencia</option>
            </select>
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {message && <p className="text-sm text-slate-600">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-3xl bg-cyan-600 px-5 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-500">
          ¿Ya tienes una cuenta? <Link to="/login" className="text-cyan-600 underline">Inicia sesión</Link>.
        </p>
      </div>
    </div>
  )
}
