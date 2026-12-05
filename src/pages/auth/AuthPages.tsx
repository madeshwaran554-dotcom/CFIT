import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { ClipboardList, Eye, EyeOff } from 'lucide-react'
import { getApiErrorMessage } from '../../api/cfitApi'
import { useAuth } from '../../contexts/useAuth'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72, 'Password is too long'),
})
type LoginValues = z.infer<typeof loginSchema>

export function Login() {
  const [show, setShow] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  })
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (values: LoginValues) => {
    setServerError(null)
    try {
      const user = await login(values.email, values.password)
      navigate(user.role === 'administrator' ? '/admin' : '/customer', { replace: true })
    } catch (error) {
      setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage feedback and issues">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" {...register('email')} className="input" placeholder="you@company.com"/>
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <div className="relative">
            <input type={show ? 'text' : 'password'} autoComplete="current-password" {...register('password')} className="input pr-10" placeholder="••••••••"/>
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-3 top-3 text-slate-400">
              {show ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
          </div>
        </Field>
        {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
        <button disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New here? <Link className="font-semibold text-blue-700" to="/register">Create an account</Link>
      </p>
    </AuthShell>
  )
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120, 'Name is too long'),
  email: z.string().email('Enter a valid email').max(254, 'Email is too long'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72, 'Password is too long'),
  confirm: z.string(),
}).refine((value) => value.password === value.confirm, {
  message: 'Passwords do not match',
  path: ['confirm'],
})
type RegisterValues = z.infer<typeof registerSchema>

export function Register() {
  const [serverError, setServerError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  })
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()

  const submit = async ({ name, email, password }: RegisterValues) => {
    setServerError(null)
    try {
      await registerUser({ name, email, password })
      navigate('/customer', { replace: true })
    } catch (error) {
      setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Start tracking feedback and issues">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Field label="Full name" error={errors.name?.message}>
          <input autoComplete="name" {...register('name')} className="input" placeholder="Alex Morgan"/>
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" {...register('email')} className="input" placeholder="alex@company.com"/>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message}>
            <input type="password" autoComplete="new-password" {...register('password')} className="input"/>
          </Field>
          <Field label="Confirm password" error={errors.confirm?.message}>
            <input type="password" autoComplete="new-password" {...register('confirm')} className="input"/>
          </Field>
        </div>
        {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
        <button disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered? <Link className="font-semibold text-blue-700" to="/login">Sign in</Link>
      </p>
    </AuthShell>
  )
}

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-600 p-2"><ClipboardList/></div>
            <b className="text-lg">CFIT Support</b>
          </div>
          <div>
            <h2 className="text-4xl font-bold leading-tight">Better feedback.<br/>Better products.</h2>
            <p className="mt-4 max-w-md text-slate-300">A simple workspace for customers and support teams to resolve issues faster.</p>
          </div>
          <p className="text-sm text-slate-500">© 2026 CFIT Support</p>
        </div>
        <div className="flex items-center justify-center p-6">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}
