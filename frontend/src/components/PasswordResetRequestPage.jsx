import { useState } from 'react'
import api from './ApiClient'
import { useNotification } from '../contexts/NotificationContext'

export default function PasswordResetRequestPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { addNotification } = useNotification()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await api.post('password-reset/', { email })
      setMessage(response.data.detail)
      addNotification('Correo de recuperación enviado si el correo existe.', 'success')
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.response?.data || err.message
      const message = typeof detail === 'string' ? detail : 'No se pudo solicitar recuperación de contraseña.'
      setError(message)
      addNotification(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6 mt-24 rounded-[2rem] bg-white shadow-2xl">
      <div className="mb-8 overflow-hidden rounded-[2rem] bg-gradient-to-r from-cyan-600 to-indigo-700 p-8 text-white">
        <h1 className="text-3xl font-bold">Recuperar contraseña</h1>
        <p className="mt-3 text-slate-100/90">Introduce tu correo y te enviaremos un enlace para restaurar el acceso.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700">Correo electrónico</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
            required
          />
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        {message && <p className="text-sm text-slate-600">{message}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-3xl bg-cyan-600 px-5 py-4 text-base font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-60"
        >
          {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
        </button>
      </form>
    </div>
  )
}
