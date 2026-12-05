import { useEffect, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'
import { cfitApi, getApiErrorMessage } from '../api/cfitApi'
import { PageHeader, LoadingState, ErrorState } from '../components/common/Ui'
import { useAuth } from '../contexts/useAuth'
import type { User } from '../types/models'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [profile, setProfile] = useState<User | null>(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const value = await cfitApi.users.me()
      setProfile(value)
      setName(value.name)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const updated = await cfitApi.users.updateMe(name)
      setProfile(updated)
      refreshUser(updated)
      toast.success('Profile updated')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState label="Loading profile…" />
  if (error && !profile) return <ErrorState message={error} onRetry={() => void load()} />

  return (
    <>
      <PageHeader title="Account settings" subtitle="Manage your CFIT profile" />
      <form onSubmit={submit} className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
        <label className="block">
          <span className="label">Full name</span>
          <input className="input" value={name} minLength={2} maxLength={120} onChange={(event) => setName(event.target.value)} />
        </label>
        <dl className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2">
          <div><dt className="text-sm text-slate-500">Email</dt><dd className="mt-1 font-medium">{profile?.email || user?.email}</dd></div>
          <div><dt className="text-sm text-slate-500">Role</dt><dd className="mt-1 font-medium capitalize">{profile?.role || user?.role}</dd></div>
        </dl>
        <button disabled={saving || name.trim().length < 2} className="btn-primary mt-6 disabled:opacity-60">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </>
  )
}
