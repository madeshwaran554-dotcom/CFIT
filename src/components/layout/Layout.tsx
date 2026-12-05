import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell, ChevronDown, LayoutDashboard, MessageSquareText, Bug, Lightbulb, Search, Menu, X,
  Users, ClipboardList, LogOut, Settings, type LucideIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cfitApi, getApiErrorMessage } from '../../api/cfitApi'
import { useAuth } from '../../contexts/useAuth'
import { useApiCollection } from '../../hooks/useApiData'
import type { Notification } from '../../types/models'
import { initials } from '../../utils/format'

export default function Layout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const navigate = useNavigate()
  const notifications = useApiCollection<Notification>(user?.role === 'customer' ? '/notifications' : null)
  const items: [string, string, string][] = user?.role === 'administrator'
    ? [['Dashboard', '/admin', 'dashboard'], ['Feedback', '/admin/feedback', 'feedback'], ['Issues', '/admin/issues', 'issues'], ['Feature Requests', '/admin/features', 'features'], ['Customers', '/admin/users', 'users']]
    : [['Dashboard', '/customer', 'dashboard'], ['Feedback', '/customer/feedback', 'feedback'], ['My Issues', '/customer/issues', 'issues'], ['Feature Requests', '/customer/features', 'features'], ['Notifications', '/customer/notifications', 'notifications']]
  const icons: Record<string, LucideIcon> = { dashboard: LayoutDashboard, feedback: MessageSquareText, issues: Bug, features: Lightbulb, users: Users, notifications: Bell }
  const unread = notifications.data.filter((notification) => !notification.read).length

  const openNotification = async (item: Notification) => {
    try {
      if (!item.read) await cfitApi.notifications.markRead(item.id)
      notifications.reload()
      setNotificationsOpen(false)
      navigate(user?.role === 'administrator' ? '/admin' : '/customer/notifications')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-950 text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center border-b border-slate-800 px-6">
          <div className="mr-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600"><ClipboardList size={20}/></div>
          <span className="font-bold">CFIT Support</span>
          <button aria-label="Close navigation" className="ml-auto lg:hidden" onClick={() => setOpen(false)}><X/></button>
        </div>
        <nav className="space-y-1 p-4">
          {items.map(([label, path, key]) => {
            const Icon = icons[key]
            return <NavLink key={path} to={path} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}><Icon size={18}/>{label}</NavLink>
          })}
        </nav>
      </aside>
      {open && <button aria-label="Close sidebar" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => setOpen(false)}/>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-slate-200 bg-white px-4 lg:px-8">
          <button aria-label="Open navigation" className="mr-3 rounded-md p-2 text-slate-600 lg:hidden" onClick={() => setOpen(true)}><Menu size={20}/></button>
          <div className="hidden max-w-md flex-1 items-center rounded-lg bg-slate-100 px-3 py-2 text-slate-400 md:flex">
            <Search size={17}/><input aria-label="Search" className="ml-2 w-full bg-transparent text-sm text-slate-700 outline-none" placeholder="Search issues, feedback..."/>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {user?.role === 'customer' && <div className="relative">
              <button aria-label="Notifications" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" onClick={() => setNotificationsOpen(!notificationsOpen)}>
                <Bell size={20}/>{unread > 0 && <span aria-label={`${unread} unread`} className="absolute right-1 top-1 h-2 w-2 rounded-full bg-blue-600"/>}
              </button>
              {notificationsOpen && <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-white p-2 shadow-xl">
                <div className="px-3 py-2 font-semibold text-slate-900">Notifications</div>
                {notifications.loading && <p role="status" className="px-3 py-2 text-sm text-slate-500">Loading…</p>}
                {notifications.error && <p role="alert" className="px-3 py-2 text-sm text-red-600">{notifications.error}</p>}
                {!notifications.loading && !notifications.error && notifications.data.length === 0 && <p className="px-3 py-2 text-sm text-slate-500">No notifications.</p>}
                {notifications.data.slice(0, 4).map((item) => <button key={item.id} onClick={() => void openNotification(item)} className="block w-full rounded-lg px-3 py-3 text-left hover:bg-slate-50">
                  <p className="text-sm font-medium text-slate-800">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.message}</p>
                </button>)}
              </div>}
            </div>}
            <div className="relative">
              <button onClick={() => setProfile(!profile)} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{initials(user?.name || 'User')}</span>
                <span className="hidden text-left md:block"><span className="block text-sm font-semibold text-slate-800">{user?.name}</span><span className="block text-xs text-slate-500">{user?.role}</span></span>
                <ChevronDown size={14} className="text-slate-400"/>
              </button>
              {profile && <div className="absolute right-0 mt-2 w-48 rounded-lg border bg-white p-2 shadow-xl">
                <button onClick={() => { setProfile(false); navigate('/profile') }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"><Settings size={16}/>Account settings</button>
                <button onClick={() => { logout(); navigate('/login', { replace: true }) }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut size={16}/>Sign out</button>
              </div>}
            </div>
          </div>
        </header>
        <main className="p-4 lg:p-8"><Outlet/></main>
      </div>
    </div>
  )
}
