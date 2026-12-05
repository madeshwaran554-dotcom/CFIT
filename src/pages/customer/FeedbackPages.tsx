import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Plus, Search, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { cfitApi, getApiErrorMessage } from '../../api/cfitApi'
import { PageHeader, StatusBadge, EmptyState, ErrorState, LoadingState } from '../../components/common/Ui'
import { useApiCollection, useApiResource } from '../../hooks/useApiData'
import { formatDate } from '../../utils/format'
import type { Feedback } from '../../types/models'

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200, 'Title is too long'),
  category: z.string().min(1, 'Choose a category').max(80, 'Category is too long'),
  description: z.string().min(20, 'Describe the feedback in at least 20 characters').max(2000, 'Description is too long'),
  rating: z.number().int().min(1, 'Select a rating').max(5),
})
type FeedbackValues = z.infer<typeof schema>

export function FeedbackList() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const feedback = useApiCollection<Feedback>('/feedback')
  const rows = feedback.data.filter((item) =>
    (status === 'All' || item.status === status) &&
    `${item.title} ${item.id}`.toLowerCase().includes(search.toLowerCase()))

  if (feedback.loading) return <LoadingState label="Loading your feedback…"/>
  if (feedback.error) return <ErrorState message={feedback.error} onRetry={feedback.reload}/>

  return (
    <>
      <PageHeader title="My Feedback" subtitle="Share ideas and review feedback status" action={<Link to="/customer/feedback/new" className="btn-primary"><Plus size={17}/>Submit Feedback</Link>}/>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="search-box"><Search size={17}/><input aria-label="Search feedback" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search feedback"/></div>
        <select aria-label="Filter by status" className="input w-auto" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Submitted</option><option>Under Review</option><option>In Progress</option><option>Resolved</option><option>Rejected</option></select>
      </div>
      {rows.length ? <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="min-w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Feedback</th><th>Category</th><th>Rating</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>{rows.map((item) => <tr key={item.id} className="border-t">
          <td className="px-5 py-4"><Link className="font-semibold text-blue-700" to={`/customer/feedback/${encodeURIComponent(item.id)}`}>{item.title}</Link><p className="mt-1 text-xs text-slate-500">{item.id}</p></td>
          <td>{item.category}</td><td>{item.rating}/5</td><td><StatusBadge status={item.status}/></td><td>{formatDate(item.createdAt)}</td>
        </tr>)}</tbody>
      </table></div> : <EmptyState/>}
    </>
  )
}

export function FeedbackForm() {
  const [rating, setRating] = useState(0)
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FeedbackValues>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0 },
  })
  const description = watch('description') || ''

  const submit = async (values: FeedbackValues) => {
    setServerError(null)
    try {
      await cfitApi.feedback.create(values)
      toast.success('Feedback submitted successfully')
      navigate('/customer/feedback')
    } catch (error) {
      setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader title="Submit Feedback" subtitle="Tell us how we can improve your experience"/>
      <form onSubmit={handleSubmit(submit)} className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <label><span className="label">Feedback title</span><input {...register('title')} className="input" placeholder="Summarize your feedback"/><Error e={errors.title?.message}/></label>
          <label><span className="label">Category</span><select {...register('category')} className="input"><option value="">Select category</option>{['Product Feedback', 'User Experience', 'Performance', 'General Feedback', 'Other'].map((item) => <option key={item}>{item}</option>)}</select><Error e={errors.category?.message}/></label>
        </div>
        <label className="mt-5 block"><span className="label">Description</span><textarea {...register('description')} className="input min-h-32" maxLength={2000} placeholder="Describe your feedback..."/><div className="mt-1 flex justify-between"><Error e={errors.description?.message}/><span className="text-xs text-slate-400">{description.length}/2000</span></div></label>
        <div className="mt-5"><span className="label">Rating</span><div className="flex gap-1">{[1, 2, 3, 4, 5].map((value) => <button type="button" aria-label={`${value} star${value === 1 ? '' : 's'}`} aria-pressed={value === rating} key={value} onClick={() => { setRating(value); setValue('rating', value, { shouldValidate: true }) }} className="rounded p-1"><Star size={24} fill={value <= rating ? '#f59e0b' : 'none'} className={value <= rating ? 'text-amber-500' : 'text-slate-300'}/></button>)}</div><Error e={errors.rating?.message}/></div>
        <div className="mt-5"><span className="label">Attachment (optional)</span><input type="file" className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700"/></div>
        {serverError && <p role="alert" className="mt-4 text-sm text-red-600">{serverError}</p>}
        <div className="mt-6 flex gap-3"><button disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Submitting…' : 'Submit Feedback'}</button><button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button></div>
      </form>
    </>
  )
}

export function FeedbackDetail() {
  const { id } = useParams()
  const feedback = useApiResource<Feedback>(id ? `/feedback/${encodeURIComponent(id)}` : null)
  if (feedback.loading) return <LoadingState label="Loading feedback…"/>
  if (feedback.error) return <ErrorState message={feedback.error} onRetry={feedback.reload}/>
  const item = feedback.data
  if (!item) return <EmptyState title="Feedback not found"/>

  return (
    <>
      <PageHeader title={item.title} subtitle={item.id}/>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 lg:col-span-2">
          <p className="label">Description</p><p className="mt-2 text-sm leading-6 text-slate-700">{item.description}</p>
          <div className="mt-6 border-t pt-5"><p className="label">Administrator response</p><p className="mt-2 text-sm text-slate-600">{item.response || 'No response yet. Your feedback is still being reviewed.'}</p></div>
        </div>
        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-slate-500">Status</p><div className="mt-2"><StatusBadge status={item.status}/></div>
          <dl className="mt-6 space-y-4 text-sm"><div><dt className="text-slate-500">Category</dt><dd className="mt-1 font-medium">{item.category}</dd></div><div><dt className="text-slate-500">Rating</dt><dd className="mt-1 font-medium">{item.rating} / 5</dd></div><div><dt className="text-slate-500">Submitted</dt><dd className="mt-1 font-medium">{formatDate(item.createdAt)}</dd></div></dl>
        </div>
      </div>
    </>
  )
}

function Error({ e }: { e?: string }) {
  return e ? <p className="mt-1 text-xs text-red-600">{e}</p> : null
}
