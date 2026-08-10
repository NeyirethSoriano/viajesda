import { useState } from 'react'

export default function TravelForm({ onCreate }) {
  const [form, setForm] = useState({ title: '', destination: '', description: '', start_date: '', end_date: '', price: '', available_spots: '' })
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = {
      ...form,
      price: parseFloat(form.price),
      available_spots: parseInt(form.available_spots, 10),
    }
    try {
      await onCreate(payload)
      setMessage('Viaje creado correctamente.')
      setForm({ title: '', destination: '', description: '', start_date: '', end_date: '', price: '', available_spots: '' })
    } catch (error) {
        setMessage('No se pudo crear el viaje. Revisa los datos ingresados.')
    }
  }

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg">
      <h3 className="mb-4 text-2xl font-bold text-slate-900">Crear nuevo viaje</h3>
      <p className="mb-4 text-slate-500">Carga un paquete de vuelo, destino y plazas disponibles.</p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input name="title" value={form.title} onChange={handleChange} placeholder="Nombre del viaje" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900" required />
        <input name="destination" value={form.destination} onChange={handleChange} placeholder="Destino" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Descripción del viaje" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900" rows="4" />
        <div className="grid gap-4 sm:grid-cols-2">
          <input name="start_date" type="date" value={form.start_date} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-4 py-3" required />
          <input name="end_date" type="date" value={form.end_date} onChange={handleChange} className="w-full rounded-xl border border-slate-200 px-4 py-3" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} placeholder="Precio" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900" required />
          <input name="available_spots" type="number" value={form.available_spots} onChange={handleChange} placeholder="Plazas disponibles" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900" required />
        </div>
        {message && <p className="text-sm text-slate-600">{message}</p>}
        <button type="submit" className="rounded-3xl bg-cyan-600 px-4 py-4 text-base font-semibold text-white hover:bg-cyan-500">Guardar viaje</button>
      </form>
    </div>
  )
}
