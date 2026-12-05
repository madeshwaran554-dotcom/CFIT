import { MessageSquareText, Bug, Clock3, CheckCircle2, Plus, Lightbulb, Bell, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardCard, ErrorState, LoadingState, StatusBadge } from '../../components/common/Ui'
import { useApiCollection } from '../../hooks/useApiData'
import { useAuth } from '../../contexts/useAuth'
import type { Feedback, FeatureRequest, Issue, Notification } from '../../types/models'

export default function CustomerDashboard() {
  const { user } = useAuth()
  const feedback = useApiCollection<Feedback>('/feedback')
  const issues = useApiCollection<Issue>('/issues')
  const features = useApiCollection<FeatureRequest>('/features')
  const notifications = useApiCollection<Notification>('/notifications')

  if (feedback.loading || issues.loading || features.loading || notifications.loading) {
    return <LoadingState label="Loading your dashboard…"/>
  }
  const failed = [feedback, issues, features, notifications].find((item) => item.error)
  if (failed?.error) return <ErrorState message={failed.error} onRetry={() => {
    feedback.reload()
    issues.reload()
    features.reload()
    notifications.reload()
  }}/>

  const recentFeedback = [...feedback.data].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3)
  const openIssues = issues.data.filter((issue) => ['Open', 'In Progress', 'Under Review'].includes(issue.status)).length
  const resolvedIssues = issues.data.filter((issue) => ['Resolved', 'Closed'].includes(issue.status)).length

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-slate-500">Here is what is happening with your support requests.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard title="Feedback submitted" value={feedback.data.length} icon={MessageSquareText}/>
        <DashboardCard title="Issues reported" value={issues.data.length} icon={Bug} color="violet"/>
        <DashboardCard title="Open issues" value={openIssues} icon={Clock3} color="amber"/>
        <DashboardCard title="Resolved issues" value={resolvedIssues} icon={CheckCircle2} color="green"/>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white xl:col-span-2">
          <div className="border-b px-5 py-4 font-semibold text-slate-900">Recent feedback</div>
          {recentFeedback.length ? recentFeedback.map((item) => (
            <Link key={item.id} to={`/customer/feedback/${item.id}`} className="flex items-center gap-3 border-b px-5 py-4 last:border-0 hover:bg-slate-50">
              <span className="rounded-lg bg-blue-50 p-2 text-blue-700"><MessageSquareText size={18}/></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{item.title}</p>
                <p className="text-xs text-slate-500">Submitted {item.createdAt}</p>
              </div>
              <StatusBadge status={item.status}/>
            </Link>
          )) : <p className="px-5 py-8 text-sm text-slate-500">No feedback submitted yet.</p>}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Quick actions</h2>
          <div className="mt-4 space-y-2">
            <Quick to="/customer/feedback/new" icon={Plus} text="Submit Feedback"/>
            <Quick to="/customer/issues/new" icon={Bug} text="Report a Bug"/>
            <Quick to="/customer/features/new" icon={Lightbulb} text="Request a Feature"/>
            <Quick to="/customer/features" icon={Lightbulb} text={`View ${features.data.length} feature requests`}/>
            <Quick to="/customer/notifications" icon={Bell} text={`${notifications.data.filter((item) => !item.read).length} unread notifications`}/>
          </div>
        </div>
      </div>
    </>
  )
}

function Quick({ to, icon: Icon, text }: { to: string; icon: LucideIcon; text: string }) {
  return <Link to={to} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-3 text-sm font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50"><Icon size={17} className="text-blue-600"/>{text}</Link>
}
