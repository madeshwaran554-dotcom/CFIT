import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Search, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { cfitApi, getApiErrorMessage } from '../../api/cfitApi'
import { PageHeader, StatusBadge, EmptyState, ErrorState, LoadingState } from '../../components/common/Ui'
import { useApiCollection, useApiResource } from '../../hooks/useApiData'
import { formatDate } from '../../utils/format'
import type { Issue } from '../../types/models'

const bugSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200, 'Title is too long'),
  description: z.string().min(20, 'Description is required').max(5000, 'Description is too long'),
  steps: z.string().min(10, 'Steps are required').max(5000, 'Steps are too long'),
  expected: z.string().max(5000).optional(),
  actual: z.string().max(5000).optional(),
  browser: z.string().max(200).optional(),
  os: z.string().max(200).optional(),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
})
type BugValues = z.infer<typeof bugSchema>

export function IssueList() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [priority, setPriority] = useState('All')
  const issues = useApiCollection<Issue>('/issues')
  const rows = useMemo(() => issues.data.filter((item) =>
    (status === 'All' || item.status === status) &&
    (priority === 'All' || item.priority === priority) &&
    `${item.id} ${item.title}`.toLowerCase().includes(search.toLowerCase())), [issues.data, search, status, priority])

  if (issues.loading) return <LoadingState label="Loading your issues…"/>
  if (issues.error) return <ErrorState message={issues.error} onRetry={issues.reload}/>

  return (
    <>
      <PageHeader title="Issue Tracking" subtitle="Monitor the status of reported bugs" action={<Link to="/customer/issues/new" className="btn-primary"><Plus size={17}/>Report a Bug</Link>}/>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="search-box"><Search size={17}/><input aria-label="Search issues" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search issue ID or title"/></div>
        <select aria-label="Filter by status" className="input w-auto" value={status} onChange={(event) => setStatus(event.target.value)}>{['All', 'Open', 'In Progress', 'Under Review', 'Resolved', 'Closed'].map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by priority" className="input w-auto" value={priority} onChange={(event) => setPriority(event.target.value)}>{['All', 'Low', 'Medium', 'High', 'Urgent'].map((value) => <option key={value}>{value}</option>)}</select>
      </div>
      {rows.length ? <div className="overflow-x-auto rounded-xl border bg-white"><table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Issue</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Updated</th></tr></thead>
        <tbody>{rows.map((item) => <tr key={item.id} className="border-t">
          <td className="px-5 py-4"><Link className="font-semibold text-blue-700" to={`/customer/issues/${encodeURIComponent(item.id)}`}>{item.title}</Link><p className="text-xs text-slate-500">{item.id}</p></td>
          <td>{item.priority}</td><td><StatusBadge status={item.status}/></td><td>{item.assignee || 'Unassigned'}</td><td>{formatDate(item.updatedAt)}</td>
        </tr>)}</tbody>
      </table></div> : <EmptyState/>}
    </>
  )
}

export function BugForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<BugValues>({
    resolver: zodResolver(bugSchema),
    defaultValues: { severity: 'Medium', priority: 'Medium' },
  })
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()

  const submit = async (values: BugValues) => {
    setServerError(null)
    try {
      await cfitApi.issues.create({ ...values, type: 'Bug' })
      toast.success('Bug report submitted')
      navigate('/customer/issues')
    } catch (error) {
      setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader title="Report a Bug" subtitle="Provide details that help our team reproduce the issue"/>
      <form onSubmit={handleSubmit(submit)} className="max-w-4xl rounded-xl border bg-white p-6">
        <div className="grid gap-5 md:grid-cols-2"><label><span className="label">Bug title</span><input {...register('title')} className="input" placeholder="Brief summary of the bug"/><Error e={errors.title?.message}/></label><label><span className="label">Severity</span><select {...register('severity')} className="input">{['Low', 'Medium', 'High', 'Critical'].map((value) => <option key={value}>{value}</option>)}</select></label></div>
        <label className="mt-5 block"><span className="label">Description</span><textarea {...register('description')} className="input min-h-24"/><Error e={errors.description?.message}/></label>
        <label className="mt-5 block"><span className="label">Steps to reproduce</span><textarea {...register('steps')} className="input min-h-24" placeholder={'1. Open the page\n2. Select an option\n3. Observe the issue'}/><Error e={errors.steps?.message}/></label>
        <div className="mt-5 grid gap-5 md:grid-cols-2"><label><span className="label">Expected result</span><textarea {...register('expected')} className="input"/></label><label><span className="label">Actual result</span><textarea {...register('actual')} className="input"/></label></div>
        <div className="mt-5 grid gap-5 md:grid-cols-3"><label><span className="label">Browser</span><input {...register('browser')} className="input" placeholder="Chrome"/></label><label><span className="label">Operating system</span><input {...register('os')} className="input" placeholder="Windows"/></label><label><span className="label">Priority</span><select {...register('priority')} className="input">{['Low', 'Medium', 'High', 'Urgent'].map((value) => <option key={value}>{value}</option>)}</select></label></div>
        <div className="mt-5"><span className="label">Screenshot or attachment</span><input type="file" accept="image/*,.pdf" className="input"/></div>
        {serverError && <p role="alert" className="mt-4 text-sm text-red-600">{serverError}</p>}
        <div className="mt-6 flex gap-3"><button disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Submitting…' : 'Submit Bug Report'}</button><button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button></div>
      </form>
    </>
  )
}

export function IssueDetail() {
  const { id } = useParams()
  const issue = useApiResource<Issue>(id ? `/issues/${encodeURIComponent(id)}` : null)
  if (issue.loading) return <LoadingState label="Loading issue…"/>
  if (issue.error) return <ErrorState message={issue.error} onRetry={issue.reload}/>
  const item = issue.data
  if (!item) return <EmptyState title="Issue not found"/>

  return (
    <>
      <PageHeader title={item.title} subtitle={`${item.id} · Reported ${formatDate(item.createdAt)}`}/>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border bg-white p-6"><p className="label">Description</p><p className="mt-2 text-sm leading-6 text-slate-700">{item.description}</p>{item.steps && <div className="mt-5"><p className="label">Steps to reproduce</p><p className="mt-2 whitespace-pre-line text-sm text-slate-700">{item.steps}</p></div>}</div>
          <div className="rounded-xl border bg-white p-6"><h2 className="font-semibold">Status history</h2>{item.history?.length ? <div className="mt-5 space-y-4">{item.history.map((entry, index) => <div key={`${entry.date}-${index}`} className="flex gap-3"><CheckCircle2 size={18} className="mt-0.5 text-emerald-600"/><div><p className="text-sm font-medium">{entry.status}</p><p className="text-xs text-slate-500">{formatDate(entry.date)}</p></div></div>)}</div> : <p className="mt-4 text-sm text-slate-500">No status history is available.</p>}</div>
        </div>
        <div className="rounded-xl border bg-white p-6"><StatusBadge status={item.status}/><dl className="mt-6 space-y-4 text-sm"><div><dt className="text-slate-500">Priority</dt><dd className="mt-1 font-medium">{item.priority}</dd></div><div><dt className="text-slate-500">Severity</dt><dd className="mt-1 font-medium">{item.severity}</dd></div><div><dt className="text-slate-500">Assigned administrator</dt><dd className="mt-1 font-medium">{item.assignee || 'Unassigned'}</dd></div><div><dt className="text-slate-500">Last updated</dt><dd className="mt-1 font-medium">{formatDate(item.updatedAt)}</dd></div></dl></div>
      </div>
    </>
  )
}

function Error({ e }: { e?: string }) {
  return e ? <p className="mt-1 text-xs text-red-600">{e}</p> : null
}
