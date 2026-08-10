import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from './ApiClient'
import TopNav from './TopNav'
import { useAuth } from '../contexts/AuthContext'

export default function AuditPage() {
  const [logs, setLogs] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await api.get('audit-logs/')
        setLogs(response.data)
        setError('')
      } catch (err) {
        setError('Unable to load audit logs. Make sure you are an admin.')
      } finally {
        setLoading(false)
      }
    }
    loadLogs()
  }, [])

  return (
    <div className="mx-auto max-w-6xl p-6">
      <TopNav user={user} onLogout={() => {
        logout()
        navigate('/login')
      }} />
      <div className="mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Audit logs</h1>
          <p className="text-slate-600">A history of model changes captured by the system.</p>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-600">Loading logs...</p>
      ) : error ? (
        <p className="text-rose-600">{error}</p>
      ) : logs.length === 0 ? (
        <p className="text-slate-600">No audit logs available.</p>
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <div key={log.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-slate-500">{new Date(log.timestamp).toLocaleString()}</p>
                  <p className="text-lg font-semibold text-slate-900">{log.action}</p>
                </div>
                <div className="text-sm text-slate-700">
                  <p>Model: {log.model_name}</p>
                  <p>Object ID: {log.object_pk}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Changed by</p>
                  <p className="text-slate-900">{log.changed_by?.username || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Source</p>
                  <p className="text-slate-900">{log.source || 'N/A'}</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-semibold text-slate-700">Changes</p>
                <pre className="mt-2 overflow-x-auto rounded-2xl bg-slate-100 p-4 text-sm text-slate-800">
                  {JSON.stringify(log.changes, null, 2)}
                </pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
