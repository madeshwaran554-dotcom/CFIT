import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowBigUp, Plus, Search } from 'lucide-react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { cfitApi, getApiErrorMessage } from '../../api/cfitApi'
import { PageHeader, StatusBadge, EmptyState, ErrorState, LoadingState } from '../../components/common/Ui'
import { useApiCollection, useApiResource } from '../../hooks/useApiData'
import type { FeatureRequest } from '../../types/models'

const featureSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200, 'Title is too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000, 'Description is too long'),
  category: z.enum(['Dashboard', 'Reporting', 'Integration', 'Accessibility']),
})
type FeatureValues = z.infer<typeof featureSchema>

export function FeatureList() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const [votingId, setVotingId] = useState<string | null>(null)
  const features = useApiCollection<FeatureRequest>('/features')
  const rows = features.data.filter((item) =>
    (category === 'All' || item.category === category) &&
    (status === 'All' || item.status === status) &&
    item.title.toLowerCase().includes(search.toLowerCase()))

  const vote = async (id: string) => {
    setVotingId(id)
    try {
      await cfitApi.features.toggleVote(id)
      features.reload()
      toast.success('Vote updated')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setVotingId(null)
    }
  }

  if (features.loading) return <LoadingState label="Loading feature requests…"/>
  if (features.error) return <ErrorState message={features.error} onRetry={features.reload}/>

  return (
    <>
      <PageHeader title="Feature Requests" subtitle="Suggest ideas and vote for popular improvements" action={<Link to="/customer/features/new" className="btn-primary"><Plus size={17}/>Request a Feature</Link>}/>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="search-box"><Search size={17}/><input aria-label="Search feature requests" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search requests"/></div>
        <select aria-label="Filter by category" className="input" value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option><option>Reporting</option><option>Integration</option><option>Dashboard</option><option>Accessibility</option></select>
        <select aria-label="Filter by status" className="input" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Under Review</option><option>Planned</option><option>In Progress</option><option>Completed</option><option>Rejected</option></select>
      </div>
      {rows.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{rows.map((item) => (
        <article key={item.id} className="rounded-xl border bg-white p-5">
          <div className="flex justify-between"><StatusBadge status={item.status}/><span className="text-xs text-slate-400">{item.category}</span></div>
          <Link to={`/customer/features/${encodeURIComponent(item.id)}`}><h2 className="mt-4 font-semibold text-slate-900">{item.title}</h2><p className="mt-2 line-clamp-2 text-sm text-slate-500">{item.description}</p></Link>
          <div className="mt-5 flex items-center justify-between border-t pt-4">
            <button disabled={votingId === item.id} aria-pressed={item.voted} onClick={() => void vote(item.id)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-60 ${item.voted ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}><ArrowBigUp size={17}/>{item.votes} votes</button>
            <Link to={`/customer/features/${encodeURIComponent(item.id)}`} className="text-sm font-medium text-blue-700">View details</Link>
          </div>
        </article>
      ))}</div> : <EmptyState/>}
    </>
  )
}

export function FeatureForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FeatureValues>({
    resolver: zodResolver(featureSchema),
    defaultValues: { category: 'Dashboard' },
  })
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()

  const submit = async (values: FeatureValues) => {
    setServerError(null)
    try {
      await cfitApi.features.create(values)
      toast.success('Feature request submitted')
      navigate('/customer/features')
    } catch (error) {
      setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader title="Request a Feature"/>
      <form onSubmit={handleSubmit(submit)} className="max-w-2xl rounded-xl border bg-white p-6">
        <label className="block"><span className="label">Feature title</span><input {...register('title')} className="input"/><small className="text-red-600">{errors.title?.message}</small></label>
        <label className="mt-5 block"><span className="label">Description</span><textarea {...register('description')} className="input min-h-32"/><small className="text-red-600">{errors.description?.message}</small></label>
        <label className="mt-5 block"><span className="label">Category</span><select {...register('category')} className="input"><option value="Dashboard">Dashboard</option><option value="Reporting">Reporting</option><option value="Integration">Integration</option><option value="Accessibility">Accessibility</option></select></label>
        {serverError && <p role="alert" className="mt-4 text-sm text-red-600">{serverError}</p>}
        <div className="mt-6 flex gap-3"><button disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Submitting…' : 'Submit Request'}</button><button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button></div>
      </form>
    </>
  )
}

export function FeatureDetail() {
  const { id } = useParams()
  const feature = useApiResource<FeatureRequest>(id ? `/features/${encodeURIComponent(id)}` : null)
  const [voting, setVoting] = useState(false)

  const vote = async () => {
    if (!id) return
    setVoting(true)
    try {
      await cfitApi.features.toggleVote(id)
      feature.reload()
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      setVoting(false)
    }
  }

  if (feature.loading) return <LoadingState label="Loading feature request…"/>
  if (feature.error) return <ErrorState message={feature.error} onRetry={feature.reload}/>
  const item = feature.data
  if (!item) return <EmptyState title="Feature not found"/>

  return (
    <>
      <PageHeader title={item.title} subtitle={item.id}/>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 lg:col-span-2">
          <p className="label">Description</p><p className="mt-2 text-sm leading-6 text-slate-700">{item.description}</p>
          <h2 className="mt-8 border-t pt-5 font-semibold">Comments</h2>
          {item.comments?.length ? <div className="mt-3 space-y-3">{item.comments.map((comment, index) => <div key={`${index}-${comment}`} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{comment}</div>)}</div> : <p className="mt-3 text-sm text-slate-500">No comments yet.</p>}
        </div>
        <div className="rounded-xl border bg-white p-6">
          <StatusBadge status={item.status}/>
          <p className="mt-6 text-3xl font-bold text-slate-900">{item.votes}</p><p className="text-sm text-slate-500">customer votes</p>
          <button disabled={voting} aria-pressed={item.voted} onClick={() => void vote()} className="btn-secondary mt-4 w-full disabled:opacity-60"><ArrowBigUp size={17}/>{item.voted ? 'Remove vote' : 'Vote for this'}</button>
          <p className="mt-5 text-sm text-slate-500">Category</p><p className="mt-1 font-medium">{item.category}</p>
        </div>
      </div>
    </>
  )
}
