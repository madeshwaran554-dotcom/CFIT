import { useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { cfitApi, getApiErrorMessage } from '../../api/cfitApi'
import { PageHeader, EmptyState, ErrorState, LoadingState } from '../../components/common/Ui'
import { useApiCollection } from '../../hooks/useApiData'
import type { Notification } from '../../types/models'

export default function NotificationsPage() {
  const notifications = useApiCollection<Notification>('/notifications')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const mark = async (id: string) => {
    setBusy(true)
    setActionError(null)
    try {
      await cfitApi.notifications.markRead(id)
      notifications.reload()
    } catch (error) {
      setActionError(getApiErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const markAll = async () => {
    setBusy(true)
    setActionError(null)
    try {
      await cfitApi.notifications.markAllRead()
      notifications.reload()
      toast.success('All notifications marked as read')
    } catch (error) {
      setActionError(getApiErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  if (notifications.loading) return <LoadingState label="Loading notifications…"/>
  if (notifications.error) return <ErrorState message={notifications.error} onRetry={notifications.reload}/>

  return (
    <>
      <PageHeader title="Notifications" subtitle="Updates about your feedback and issues" action={<button disabled={busy || notifications.data.every((item) => item.read)} onClick={() => void markAll()} className="btn-secondary disabled:opacity-60"><CheckCheck size={17}/>Mark all as read</button>}/>
      {actionError && <div className="mb-4"><ErrorState message={actionError}/></div>}
      {notifications.data.length ? (
        <div className="overflow-hidden rounded-xl border bg-white">
          {notifications.data.map((item) => (
            <button key={item.id} disabled={busy || item.read} onClick={() => void mark(item.id)} className={`flex w-full gap-3 border-b px-5 py-4 text-left last:border-0 disabled:cursor-default ${item.read ? 'bg-white' : 'bg-blue-50/60'}`}>
              <span className="mt-1 rounded-lg bg-white p-2 text-blue-700 shadow-sm"><Bell size={17}/></span>
              <div className="flex-1"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-900">{item.title}</p>{!item.read && <span className="h-2 w-2 rounded-full bg-blue-600"/>}</div><p className="mt-1 text-sm text-slate-600">{item.message}</p><p className="mt-2 text-xs text-slate-400">{item.createdAt}</p></div>
            </button>
          ))}
        </div>
      ) : <EmptyState title="No notifications" message="Updates about your feedback and issues will appear here."/>}
    </>
  )
}
