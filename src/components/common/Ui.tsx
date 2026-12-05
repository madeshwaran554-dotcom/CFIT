import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type DashboardColor = 'blue' | 'green' | 'amber' | 'violet';

export function DashboardCard({ title, value, icon: Icon, color = 'blue' }: { title: string; value: string | number; icon: LucideIcon; color?: DashboardColor }) {
 const colors: Record<DashboardColor, string> = { blue:'bg-blue-50 text-blue-700', green:'bg-emerald-50 text-emerald-700', amber:'bg-amber-50 text-amber-700', violet:'bg-violet-50 text-violet-700' };
 return <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-slate-500">{title}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value}</p></div><div className={`rounded-lg p-3 ${colors[color]}`}><Icon size={22}/></div></div></div>;
}

export function StatusBadge({status}:{status:string}){
 const map: Record<string,string>={Resolved:'bg-emerald-50 text-emerald-700',Closed:'bg-emerald-50 text-emerald-700',Completed:'bg-emerald-50 text-emerald-700',Open:'bg-blue-50 text-blue-700',Submitted:'bg-blue-50 text-blue-700','Under Review':'bg-amber-50 text-amber-700','In Progress':'bg-violet-50 text-violet-700',Planned:'bg-violet-50 text-violet-700',Rejected:'bg-red-50 text-red-700',Inactive:'bg-slate-100 text-slate-600',Active:'bg-emerald-50 text-emerald-700'};
 return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${map[status]||'bg-slate-100 text-slate-700'}`}>{status}</span>;
}

export function EmptyState({title='No results found',message='Try changing your search or filters.'}:{title?:string,message?:string}){return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center"><p className="font-semibold text-slate-800">{title}</p><p className="mt-1 text-sm text-slate-500">{message}</p></div>}

export function LoadingState({label='Loading...'}:{label?:string}){return <div role="status" className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">{label}</div>}

export function ErrorState({message,onRetry}:{message:string,onRetry?:()=>void}){return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-800"><p>{message}</p>{onRetry&&<button type="button" onClick={onRetry} className="mt-3 font-semibold underline">Try again</button>}</div>}

export function Modal({open,title,onClose,children}:{open:boolean,title:string,onClose:()=>void,children:ReactNode}){if(!open)return null;return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-xl bg-white shadow-xl"><div className="flex items-center justify-between border-b px-6 py-4"><h2 id="modal-title" className="text-lg font-semibold text-slate-900">{title}</h2><button aria-label="Close dialog" onClick={onClose} className="rounded-md px-2 py-1 text-slate-400 hover:bg-slate-100">×</button></div><div className="p-6">{children}</div></div></div>}

export function PageHeader({title,subtitle,action}:{title:string,subtitle?:string,action?:ReactNode}){return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">{title}</h1>{subtitle&&<p className="mt-1 text-sm text-slate-500">{subtitle}</p>}</div>{action}</div>}