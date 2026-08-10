import { useState } from 'react'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pendiente' },
  { value: 'confirmed', label: 'Confirmada' },
  { value: 'cancelled', label: 'Cancelada' },
]

export default function ReservationCard({ reserva, role, onUpdate }) {
  const [status, setStatus] = useState(reserva.status)
  const [seats, setSeats] = useState(reserva.seats)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const canEditStatus = role === 'admin' || role === 'agencia'
  const canEditSeats = role === 'cliente' && reserva.status !== 'cancelled'
  const canCancel = role === 'cliente' || role === 'admin' || role === 'agencia'

  const handleSave = async () => {
    setLoading(true)
    try {
      const payload = {}
      if (canEditStatus) payload.status = status
      if (canEditSeats) payload.seats = parseInt(seats, 10)
      await onUpdate(reserva.id, payload)
      setMessage('Reserva actualizada correctamente.')
    } catch (err) {
      setMessage('Error al actualizar. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    setLoading(true)
    try {
      await onUpdate(reserva.id, { status: 'cancelled' })
      setStatus('cancelled')
      setMessage('Reserva cancelada.')
    } catch (err) {
      setMessage('Error al cancelar. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <div className="mb-3 flex flex-col gap-2">
        <p className="text-sm text-slate-500">Viaje: {reserva.viaje.title}</p>
        <p className="text-base font-semibold text-slate-900">Asientos: {reserva.seats}</p>
        <p className="text-sm text-slate-700">Estado: {reserva.status}</p>
      </div>

      {canEditStatus && (
        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-700">Cambiar estado</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3">
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {canEditSeats && (
        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-700">Asientos</label>
          <input
            type="number"
            min="1"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
        </div>
      )}

      {(canEditStatus || canEditSeats) && (
            <button
          type="button"
          disabled={loading}
          onClick={handleSave}
          className="mb-3 w-full rounded-xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-700 disabled:opacity-50"
        >
          Guardar cambios
        </button>
      )}

      {canCancel && reserva.status !== 'cancelled' && (
        <button
          type="button"
          disabled={loading}
          onClick={handleCancel}
          className="w-full rounded-xl bg-rose-600 px-4 py-3 text-white hover:bg-rose-500 disabled:opacity-50"
        >
          Cancelar reserva
        </button>
      )}

      {message && <p className="mt-3 text-sm text-slate-600">{message}</p>}
    </div>
  )
}
