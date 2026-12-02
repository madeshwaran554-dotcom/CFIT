import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader, EmptyState } from '../../components/common/Ui';
import { mockService } from '../../services/mockService';

export default function NotificationsPage() {
 const [, setTick] = useState(0);
 const data = mockService.notifications();
 const mark = (id: string) => { mockService.markRead(id); setTick(v => v + 1); };
 const markAll = () => { mockService.markAllRead(); setTick(v => v + 1); toast.success('All notifications marked as read'); };
 return (
  <>
   <PageHeader title="Notifications" subtitle="Updates about your feedback and issues" action={<button onClick={markAll} className="btn-secondary"><CheckCheck size={17}/>Mark all as read</button>}/>
   {data.length ? (
    <div className="overflow-hidden rounded-xl border bg-white">
     {data.map(n => (
      <button key={n.id} onClick={() => mark(n.id)} className={`flex w-full gap-3 border-b px-5 py-4 text-left last:border-0 ${n.read ? 'bg-white' : 'bg-blue-50/60'}`}>
       <span className="mt-1 rounded-lg bg-white p-2 text-blue-700 shadow-sm"><Bell size={17}/></span>
       <div className="flex-1"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-900">{n.title}</p>{!n.read && <span className="h-2 w-2 rounded-full bg-blue-600"/>}</div><p className="mt-1 text-sm text-slate-600">{n.message}</p><p className="mt-2 text-xs text-slate-400">{n.createdAt}</p></div>
      </button>
     ))}
    </div>
   ) : <EmptyState/>}
  </>
 );
}