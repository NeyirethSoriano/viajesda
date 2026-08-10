import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from './ApiClient'
import BookingForm from './BookingForm'
import ReservationCard from './ReservationCard'
import TopNav from './TopNav'
import TravelForm from './TravelForm'
import UserProfileForm from './UserProfileForm'
import { useAuth } from '../contexts/AuthContext'

export default function DashboardPage() {
  const [viajes, setViajes] = useState([])
  const [reservas, setReservas] = useState([])
  const [error, setError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const { user, logout, refreshUser, setUser } = useAuth()
  const role = user?.profile?.role || 'cliente'
  const navigate = useNavigate()

  const loadData = async () => {
    try {
      const [viajesRes, reservasRes, profileRes] = await Promise.all([
        api.get('viajes/'),
        api.get('reservas/'),
        api.get('profile/'),
      ])
      setViajes(viajesRes.data)
      setReservas(reservasRes.data)
      setUser(profileRes.data)
      setError('')
    } catch (err) {
      setError('No se pudo cargar la información. Verifica que el backend esté activo.')
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleProfileSave = async (payload) => {
    await api.patch('profile/', payload)
    const profileRes = await api.get('profile/')
    setUser(profileRes.data)
    await refreshUser()
    setProfileMessage('Perfil actualizado correctamente.')
  }

  const createViaje = async (payload) => {
    await api.post('viajes/', payload)
    await loadData()
  }

  const createReserva = async (payload) => {
    await api.post('reservas/', payload)
    await loadData()
  }

  const updateReserva = async (reservaId, payload) => {
    await api.patch(`reservas/${reservaId}/`, payload)
    await loadData()
  }

  const canCreateViaje = role === 'agencia' || role === 'admin'
  const canCreateReserva = role === 'cliente'
  const showReserveSection = role !== 'agencia'

  return (
    <div className="mx-auto max-w-6xl p-6">
      <section className="mb-8 overflow-hidden rounded-[2rem] border border-white/60 bg-gradient-to-br from-slate-950 via-cyan-700 to-indigo-700 px-8 py-10 text-white shadow-[0_30px_80px_rgba(15,23,42,0.20)]">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-100/90">Panel de agencia</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">Tu gestión de vuelos y reservas, con estilo premium</h2>
            <p className="mt-4 max-w-2xl text-lg text-cyan-100/90">Crea nuevos viajes, controla reservas y gestiona clientes desde una experiencia diseñada para agencias modernas.</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="rounded-3xl bg-white px-6 py-4 text-base font-semibold text-slate-900 shadow-xl transition hover:bg-slate-100"
              >
                Ver panel
              </button>
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="rounded-3xl border border-white/30 bg-white/10 px-6 py-4 text-base font-semibold text-white transition hover:bg-white/20"
              >
                Registrar nuevo usuario
              </button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur-sm">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80"
              alt="Avión despegando"
              className="h-full min-h-[320px] w-full rounded-[1.75rem] object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-[1.75rem] bg-gradient-to-t from-slate-950/80 to-transparent p-6 text-white">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">Servicio premium</p>
              <p className="mt-2 text-xl font-semibold">Gestiona tus rutas y clientes al instante</p>
            </div>
          </div>
        </div>
      </section>
      <TopNav user={user} onLogout={handleLogout} />
      {error && <p className="mt-4 text-rose-600">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
        <div className="window-panel">
          <div className="window-header">
            <div className="window-title">
              <span className="window-title-dot"></span>
              <span>Ventana de usuario</span>
            </div>
            <span className="text-sm text-slate-500">Perfil, reservas y acciones</span>
          </div>
          <div className="window-body">
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">Nombre</p>
                <p className="text-base font-semibold text-slate-900">{user?.first_name || user?.username || 'Nombre desconocido'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Correo electrónico</p>
                <p className="text-base font-semibold text-slate-900">{user?.email || 'No proporcionado'}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Rol</p>
                <p className="text-base font-semibold text-slate-900">{role}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Compañía</p>
                <p className="text-base font-semibold text-slate-900">{user?.profile?.company || 'No aplica'}</p>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-slate-900">Reservas</h3>
                {reservas.length === 0 ? (
                  <p className="text-sm text-slate-500">Aún no tienes reservas.</p>
                ) : (
                  <div className="space-y-3">
                    {reservas.map((reserva) => (
                      <ReservationCard key={reserva.id} reserva={reserva} role={role} onUpdate={updateReserva} />
                    ))}
                  </div>
                )}
              </div>

              {canCreateReserva ? (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <h3 className="mb-3 text-lg font-semibold text-slate-900">Crear reserva</h3>
                  <BookingForm viajes={viajes} onCreate={createReserva} />
                </div>
              ) : (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                  <h3 className="mb-3 text-lg font-semibold text-slate-900">Crear reserva</h3>
                  <p className="text-sm text-slate-500">
                    {role === 'agencia'
                      ? 'Las agencias pueden revisar reservas, pero no crear nuevas desde este panel.'
                      : 'Solo los clientes pueden crear reservas desde este panel.'}
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="window-footer">
            <span className="text-sm text-slate-500">
              {role === 'admin'
                ? 'Accede a la auditoría y gestiona todas las reservas.'
                : 'Gestiona tu perfil y reserva tus viajes en un mismo espacio.'}
            </span>
          </div>
        </div>

        <div className="window-panel">
          <div className="window-header">
            <div className="window-title">
              <span className="window-title-dot"></span>
              <span>Ventana de administración</span>
            </div>
            <span className="text-sm text-slate-500">Viajes, operaciones y datos</span>
          </div>
          <div className="window-body">
            <div className="grid gap-6">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-slate-900">Viajes disponibles</h3>
                {viajes.length === 0 ? (
                  <p className="text-sm text-slate-500">No hay viajes disponibles aún.</p>
                ) : (
                  <div className="space-y-4">
                    {viajes.map((viaje) => (
                      <div key={viaje.id} className="travel-card-hover rounded-[1.4rem] border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm text-slate-500">{viaje.destination}</p>
                            <h4 className="text-base font-semibold text-slate-900">{viaje.title}</h4>
                          </div>
                          <span className="rounded-full bg-cyan-100 px-3 py-1 text-sm font-semibold text-cyan-700">${viaje.price}</span>
                        </div>
                        <p className="mt-3 text-sm text-slate-600">{viaje.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-slate-900">Crear o actualizar viajes</h3>
                {canCreateViaje ? (
                  <TravelForm onCreate={createViaje} />
                ) : (
                  <p className="text-sm text-slate-500">Solo agencias y administradores pueden agregar viajes.</p>
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h3 className="mb-3 text-lg font-semibold text-slate-900">Acciones rápidas</h3>
                <div className="space-y-3">
                  <button onClick={handleLogout} className="btn-window-action bg-cyan-600 text-white hover:bg-cyan-700">Cerrar sesión</button>
                  {role === 'admin' && (
                    <button onClick={() => navigate('/audit-logs')} className="btn-window-action border border-slate-200 bg-white text-slate-900 hover:bg-slate-100">Ver auditoría</button>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="window-footer">
            <span className="text-sm text-slate-500">Solo los usuarios con permisos de agencia o administración pueden modificar viajes.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
