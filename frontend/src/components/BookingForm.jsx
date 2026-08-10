import { useEffect, useState } from 'react'

export default function BookingForm({ viajes, onCreate }) {
  const [viajeId, setViajeId] = useState('')
  const [seats, setSeats] = useState(1)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (viajes.length > 0 && !viajeId) {
      setViajeId(String(viajes[0].id))
    }
  }, [viajes, viajeId])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    const parsedSeats = parseInt(seats, 10)

    if (!viajeId) {
      setMessage('Selecciona un viaje antes de reservar.')
      return
    }

    if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
      setMessage('Ingresa un número válido de asientos.')
      return
    }

    setIsSubmitting(true)
    try {
      await onCreate({ viaje_id: Number(viajeId), seats: parsedSeats })
      setMessage('Reserva creada con éxito.')
      setSeats(1)
    } catch (error) {
      console.error('Reservation error:', error.response?.data || error.message)
      const data = error?.response?.data
      let errorMessage = 'No se pudo crear la reserva.'
      if (typeof data === 'string') {
        errorMessage = data
      } else if (data?.detail) {
        errorMessage = data.detail
      } else if (data?.seats) {
        errorMessage = `Asientos: ${Array.isArray(data.seats) ? data.seats[0] : data.seats}`
      } else if (data?.viaje) {
        errorMessage = `Viaje: ${Array.isArray(data.viaje) ? data.viaje[0] : data.viaje}`
      } else if (data && Object.keys(data).length > 0) {
        const firstError = Object.values(data)[0]
        errorMessage = Array.isArray(firstError) ? firstError[0] : firstError
      }
      setMessage(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg">
      <h3 className="mb-4 text-2xl font-bold text-slate-900">Nueva reserva</h3>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <select value={viajeId} onChange={(e) => setViajeId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3">
          {viajes.map((viaje) => (
            <option key={viaje.id} value={viaje.id}>
              {viaje.title} - {viaje.destination} ({viaje.available_spots} plazas)
            </option>
          ))}
        </select>
        <input type="number" min="1" value={seats} onChange={(e) => setSeats(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3" />
        {message && <p className="text-sm text-slate-600">{message}</p>}
        <button type="submit" disabled={isSubmitting} className="rounded-3xl bg-cyan-600 px-4 py-4 text-white hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? 'Creando reserva...' : 'Reservar vuelo'}
        </button>
      </form>
    </div>
  )
}
