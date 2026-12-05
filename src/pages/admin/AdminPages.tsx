import { useState } from 'react'
import { Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { cfitApi, getApiErrorMessage } from '../../api/cfitApi'
import { PageHeader, StatusBadge, EmptyState, ErrorState, LoadingState, Modal } from '../../components/common/Ui'
import { useApiCollection } from '../../hooks/useApiData'
import { formatDate, initials } from '../../utils/format'
import type { Feedback, FeedbackStatus, FeatureRequest, FeatureStatus, Issue, IssueStatus, User } from '../../types/models'

const feedbackStatuses: FeedbackStatus[] = ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected']
const issueStatuses: IssueStatus[] = ['Open', 'In Progress', 'Under Review', 'Resolved', 'Closed']
const featureStatuses: FeatureStatus[] = ['Under Review', 'Planned', 'In Progress', 'Completed', 'Rejected']

export function AdminFeedback() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState<Feedback | null>(null)
  const [response, setResponse] = useState('')
  const [responseStatus, setResponseStatus] = useState<FeedbackStatus>('Under Review')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const feedback = useApiCollection<Feedback>('/feedback')
  const rows = feedback.data.filter((item) =>
    (status === 'All' || item.status === status) &&
    (category === 'All' || item.category === category) &&
    `${item.title} ${item.customerName}`.toLowerCase().includes(search.toLowerCase()))

  const update = async (id: string, patch: Partial<Pick<Feedback, 'status' | 'response'>>) => {
    setActionError(null)
    try {
      await cfitApi.feedback.update(id, patch)
      feedback.reload()
      return true
    } catch (error) {
      setActionError(getApiErrorMessage(error))
      return false
    }
  }

  const saveResponse = async () => {
    if (!selected) return
    setBusy(true)
    if (await update(selected.id, { response, status: responseStatus })) {
      setSelected(null)
      toast.success('Response saved')
    }
    setBusy(false)
  }

  if (feedback.loading) return <LoadingState label="Loading feedback…"/>
  if (feedback.error) return <ErrorState message={feedback.error} onRetry={feedback.reload}/>

  return (
    <>
      <PageHeader title="Feedback Management"/>
      {actionError && <div className="mb-4"><ErrorState message={actionError}/></div>}
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="search-box"><Search size={17}/><input aria-label="Search feedback" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer or title"/></div>
        <select aria-label="Filter by status" className="input w-auto" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option>{feedbackStatuses.map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by category" className="input w-auto" value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{[...new Set(feedback.data.map((item) => item.category))].sort().map((value) => <option key={value}>{value}</option>)}</select>
      </div>
      {rows.length ? <div className="overflow-x-auto rounded-xl border bg-white"><table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Feedback</th><th>Customer</th><th>Category</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map((item) => <tr key={item.id} className="border-t">
          <td className="px-5 py-4"><p className="font-semibold">{item.title}</p><p className="text-xs text-slate-500">{item.id}</p></td><td>{item.customerName}</td><td>{item.category}</td>
          <td><select aria-label={`Status for ${item.title}`} value={item.status} onChange={(event) => void update(item.id, { status: event.target.value as FeedbackStatus })} className="rounded-md border px-2 py-1 text-xs">{feedbackStatuses.map((value) => <option key={value}>{value}</option>)}</select></td>
          <td><button onClick={() => { setSelected(item); setResponse(item.response || ''); setResponseStatus(item.status) }} className="text-sm font-medium text-blue-700">Respond</button></td>
        </tr>)}</tbody>
      </table></div> : <EmptyState/>}
      <Modal open={!!selected} title="Administrator response" onClose={() => setSelected(null)}>
        <label className="block"><span className="label">Response</span><textarea value={response} onChange={(event) => setResponse(event.target.value)} className="input min-h-32" placeholder="Write a customer-visible response..."/></label>
        <label className="mt-4 block"><span className="label">Status</span><select value={responseStatus} onChange={(event) => setResponseStatus(event.target.value as FeedbackStatus)} className="input">{feedbackStatuses.map((value) => <option key={value}>{value}</option>)}</select></label>
        <div className="mt-4 flex justify-end gap-2"><button onClick={() => setSelected(null)} className="btn-secondary">Cancel</button><button disabled={busy} onClick={() => void saveResponse()} className="btn-primary disabled:opacity-60">{busy ? 'Saving…' : 'Save Response'}</button></div>
      </Modal>
    </>
  )
}

export function AdminIssues() {
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('All')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const issues = useApiCollection<Issue>('/issues')
  const rows = issues.data.filter((item) =>
    `${item.id} ${item.title}`.toLowerCase().includes(search.toLowerCase()) &&
    (priority === 'All' || item.priority === priority))

  const move = async (id: string, status: IssueStatus) => {
    setBusyId(id)
    setActionError(null)
    try {
      await cfitApi.issues.update(id, { status })
      issues.reload()
      toast.success(`Issue moved to ${status}`)
    } catch (error) {
      setActionError(getApiErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  if (issues.loading) return <LoadingState label="Loading issues…"/>
  if (issues.error) return <ErrorState message={issues.error} onRetry={issues.reload}/>

  return (
    <>
      <PageHeader title="Issue Management"/>
      {actionError && <div className="mb-4"><ErrorState message={actionError}/></div>}
      <div className="mb-5 flex flex-wrap gap-3"><div className="search-box"><Search size={17}/><input aria-label="Search issues" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search issue ID or title"/></div><select aria-label="Filter by priority" className="input w-auto" value={priority} onChange={(event) => setPriority(event.target.value)}>{['All', 'Low', 'Medium', 'High', 'Urgent'].map((value) => <option key={value}>{value}</option>)}</select></div>
      <div className="grid gap-4 xl:grid-cols-5">{issueStatuses.map((column) => <div key={column} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const id = event.dataTransfer.getData('text/plain'); if (id) void move(id, column) }} className="min-h-96 rounded-xl bg-slate-100 p-3">
        <div className="mb-3 flex items-center justify-between px-1"><h2 className="text-sm font-semibold">{column}</h2><span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500">{rows.filter((item) => item.status === column).length}</span></div>
        <div className="space-y-3">{rows.filter((item) => item.status === column).map((item) => <div key={item.id} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)} className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-400">{item.id}</p><p className="mt-1 text-sm font-semibold">{item.title}</p><div className="mt-3 flex justify-between text-xs"><span>{item.priority}</span><span>{item.assignee || 'Unassigned'}</span></div>
          <select aria-label={`Status for ${item.title}`} disabled={busyId === item.id} value={item.status} onChange={(event) => void move(item.id, event.target.value as IssueStatus)} className="mt-3 w-full rounded border px-2 py-1 text-xs">{issueStatuses.map((value) => <option key={value}>{value}</option>)}</select>
        </div>)}</div>
      </div>)}</div>
    </>
  )
}

export function AdminFeatures() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [actionError, setActionError] = useState<string | null>(null)
  const features = useApiCollection<FeatureRequest>('/features')
  const rows = features.data.filter((item) => (status === 'All' || item.status === status) && item.title.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.votes - a.votes)

  const update = async (id: string, value: FeatureStatus) => {
    setActionError(null)
    try {
      await cfitApi.features.update(id, { status: value })
      features.reload()
    } catch (error) {
      setActionError(getApiErrorMessage(error))
    }
  }

  if (features.loading) return <LoadingState label="Loading feature requests…"/>
  if (features.error) return <ErrorState message={features.error} onRetry={features.reload}/>

  return (
    <>
      <PageHeader title="Feature Request Management"/>
      {actionError && <div className="mb-4"><ErrorState message={actionError}/></div>}
      <div className="mb-4 flex flex-wrap gap-3"><div className="search-box"><Search size={17}/><input aria-label="Search feature requests" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title"/></div><select aria-label="Filter by status" className="input w-auto" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option>{featureStatuses.map((value) => <option key={value}>{value}</option>)}</select></div>
      {rows.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{rows.map((item) => <div key={item.id} className="rounded-xl border bg-white p-5"><StatusBadge status={item.status}/><h2 className="mt-3 font-semibold">{item.title}</h2><p className="mt-2 text-sm text-slate-500">{item.votes} votes · {item.category}</p><select aria-label={`Status for ${item.title}`} value={item.status} onChange={(event) => void update(item.id, event.target.value as FeatureStatus)} className="input mt-4">{featureStatuses.map((value) => <option key={value}>{value}</option>)}</select></div>)}</div> : <EmptyState/>}
    </>
  )
}

export function AdminUsers() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const users = useApiCollection<User>('/users')
  const feedback = useApiCollection<Feedback>('/feedback')
  const issues = useApiCollection<Issue>('/issues')
  const collections = [users, feedback, issues]
  const rows = users.data.filter((item) => item.role === 'customer' && (status === 'All' || item.status === status) && `${item.name} ${item.email}`.toLowerCase().includes(search.toLowerCase()))

  const toggleStatus = async (user: User) => {
    setBusyId(user.id)
    setActionError(null)
    try {
      await cfitApi.users.update(user.id, user.status === 'Active' ? 'Inactive' : 'Active')
      users.reload()
    } catch (error) {
      setActionError(getApiErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  if (collections.some((collection) => collection.loading)) return <LoadingState label="Loading customer accounts…"/>
  const failed = collections.find((collection) => collection.error)
  if (failed?.error) return <ErrorState message={failed.error} onRetry={() => collections.forEach((collection) => collection.reload())}/>

  return (
    <>
      <PageHeader title="Customer Management"/>
      {actionError && <div className="mb-4"><ErrorState message={actionError}/></div>}
      <div className="mb-4 flex flex-wrap gap-3"><div className="search-box"><Search size={17}/><input aria-label="Search customers" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customers"/></div><select aria-label="Filter by status" className="input w-auto" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Active</option><option>Inactive</option></select></div>
      {rows.length ? <div className="overflow-x-auto rounded-xl border bg-white"><table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Customer</th><th>Registered</th><th>Feedback</th><th>Issues</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map((user) => <tr key={user.id} className="border-t">
          <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{initials(user.name)}</span><div><p className="font-semibold">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></div></div></td>
          <td>{formatDate(user.registeredAt)}</td><td>{feedback.data.filter((item) => item.customerId === user.id).length}</td><td>{issues.data.filter((item) => item.customerId === user.id).length}</td><td><StatusBadge status={user.status}/></td>
          <td><button disabled={busyId === user.id} onClick={() => void toggleStatus(user)} className="text-sm font-medium text-blue-700 disabled:opacity-60">{busyId === user.id ? 'Saving…' : user.status === 'Active' ? 'Deactivate' : 'Activate'}</button></td>
        </tr>)}</tbody>
      </table></div> : <EmptyState/>}
    </>
  )
}
