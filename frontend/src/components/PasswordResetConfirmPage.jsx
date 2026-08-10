import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from './ApiClient'
import { useNotification } from '../contexts/NotificationContext'

function useQuery() {
  return new URLSearchParams(useLocation().search)
}

export default function PasswordResetConfirmPage() {
  const query = useQuery()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const { addNotification } = useNotification()

  const uid = query.get('uid') || ''
  const token = query.get('token') || ''

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('password-reset-confirm/', {
        uid,
        token,
        new_password: password,
      })
      setMessage(response.data.detail)
      addNotification('Contraseña restablecida con éxito.', 'success')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.response?.data || err.message
      const message = typeof detail === 'string' ? detail : 'No se pudo restablecer la contraseña.'
      setError(message)
      addNotification(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6 mt-24 rounded-[2rem] bg-white shadow-2xl">
      <div className="mb-8 overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-700 via-cyan-600 to-slate-900 p-8 text-white">
        <h1 className="text-3xl font-bold">Restablecer contraseña</h1>
        <p className="mt-3 text-slate-100/90">Introduce una nueva contraseña para acceder a tu cuenta.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700">Nueva contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
            required
            minLength={8}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700">Confirmar contraseña</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
            required
            minLength={8}
          />
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        {message && <p className="text-sm text-slate-600">{message}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-3xl bg-cyan-600 px-5 py-4 text-base font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-60"
        >
          {loading ? 'Restableciendo...' : 'Restablecer contraseña'}
        </button>
      </form>
    </div>
  )
}
