import { Users, MessageSquareText, Bug, Clock3, CheckCircle2, Lightbulb } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { DashboardCard, ErrorState, LoadingState, StatusBadge } from '../../components/common/Ui'
import { useApiCollection } from '../../hooks/useApiData'
import type { Feedback, FeatureRequest, Issue, User } from '../../types/models'
import type { ReactNode } from 'react'

export default function AdminDashboard() {
  const users = useApiCollection<User>('/users')
  const feedback = useApiCollection<Feedback>('/feedback')
  const issues = useApiCollection<Issue>('/issues')
  const features = useApiCollection<FeatureRequest>('/features')
  const collections = [users, feedback, issues, features]

  if (collections.some((collection) => collection.loading)) return <LoadingState label="Loading administrator dashboard…"/>
  const failed = collections.find((collection) => collection.error)
  if (failed?.error) return <ErrorState message={failed.error} onRetry={() => collections.forEach((collection) => collection.reload())}/>

  const customerUsers = users.data.filter((user) => user.role === 'customer')
  const priority = ['Low', 'Medium', 'High', 'Urgent'].map((name) => ({
    name,
    value: issues.data.filter((issue) => issue.priority === name).length,
  }))
  const status = ['Open', 'In Progress', 'Under Review', 'Resolved'].map((name) => ({
    name,
    value: issues.data.filter((issue) => issue.status === name).length,
  }))
  const colors = ['#2563eb', '#7c3aed', '#f59e0b', '#10b981']
  const recentFeedback = [...feedback.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4)
  const recentIssues = [...issues.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4)

  return (
    <>
      <div className="mb-6"><h1 className="text-2xl font-bold text-slate-900">Administrator Dashboard</h1><p className="mt-1 text-sm text-slate-500">Monitor support performance and customer activity.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardCard title="Total customers" value={customerUsers.length} icon={Users}/>
        <DashboardCard title="Total feedback" value={feedback.data.length} icon={MessageSquareText} color="violet"/>
        <DashboardCard title="Bug reports" value={issues.data.length} icon={Bug} color="amber"/>
        <DashboardCard title="Open issues" value={issues.data.filter((item) => ['Open', 'In Progress', 'Under Review'].includes(item.status)).length} icon={Clock3} color="amber"/>
        <DashboardCard title="Resolved issues" value={issues.data.filter((item) => ['Resolved', 'Closed'].includes(item.status)).length} icon={CheckCircle2} color="green"/>
        <DashboardCard title="Pending features" value={features.data.filter((item) => ['Under Review', 'Planned'].includes(item.status)).length} icon={Lightbulb} color="violet"/>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <ChartCard title="Issues by status"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={status} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85}>{status.map((item, index) => <Cell key={item.name} fill={colors[index]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></ChartCard>
        <ChartCard title="Issues by priority"><ResponsiveContainer width="100%" height={260}><BarChart data={priority}><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]}/></BarChart></ResponsiveContainer></ChartCard>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border bg-white"><div className="border-b px-5 py-4 font-semibold">Recent customer feedback</div>{recentFeedback.length ? recentFeedback.map((item) => <div key={item.id} className="flex items-center justify-between border-b px-5 py-4 last:border-0"><div><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.customerName}</p></div><StatusBadge status={item.status}/></div>) : <p className="px-5 py-6 text-sm text-slate-500">No feedback submitted.</p>}</div>
        <div className="rounded-xl border bg-white"><div className="border-b px-5 py-4 font-semibold">Recent bug reports</div>{recentIssues.length ? recentIssues.map((item) => <div key={item.id} className="flex items-center justify-between border-b px-5 py-4 last:border-0"><div><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.id} · {item.priority}</p></div><StatusBadge status={item.status}/></div>) : <p className="px-5 py-6 text-sm text-slate-500">No issues reported.</p>}</div>
      </div>
    </>
  )
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return <div className="min-w-0 rounded-xl border bg-white p-5"><h2 className="mb-4 font-semibold">{title}</h2>{children}</div>
}
