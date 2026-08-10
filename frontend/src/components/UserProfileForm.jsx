import { useEffect, useState } from 'react'

export default function UserProfileForm({ user, onSave }) {
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    profile: {
      phone: user?.profile?.phone || '',
      company: user?.profile?.company || '',
    },
  })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setForm({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      profile: {
        phone: user?.profile?.phone || '',
        company: user?.profile?.company || '',
      },
    })
  }, [user])

  const handleChange = (event) => {
    const { name, value } = event.target
    if (name === 'phone' || name === 'company') {
      setForm({ ...form, profile: { ...form.profile, [name]: value } })
    } else {
      setForm({ ...form, [name]: value })
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)
    try {
      await onSave(form)
      setMessage('Perfil guardado correctamente.')
    } catch (error) {
      setMessage('No se pudo guardar el perfil. Intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg">
      <h3 className="mb-4 text-2xl font-bold text-slate-900">Editar perfil</h3>
      <p className="mb-6 text-slate-500">Actualiza tu información personal y de contacto.</p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-semibold text-slate-700">Nombre</label>
          <input
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700">Apellido</label>
          <input
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700">Correo electrónico</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700">Teléfono</label>
          <input
            name="phone"
            value={form.profile.phone}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700">Empresa</label>
          <input
            name="company"
            value={form.profile.company}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
        </div>
        {message && <p className="text-sm text-slate-600">{message}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? 'Guardando perfil...' : 'Guardar perfil'}
        </button>
      </form>
    </div>
  )
}
