import { useState } from 'react'
import { GraduationCap } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthPage({ mode = 'login' }) {
  const { user, authenticate } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isLogin = mode === 'login'

  if (user) return <Navigate to={user.role === 'instructor' ? '/instructor' : '/student'} replace />

  const submitForm = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await authenticate(isLogin ? 'login' : 'register', isLogin ? { email: form.email, password: form.password } : form)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to contact the server')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_480px]">
      <section className="hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-500"><GraduationCap /></div><span className="font-bold">Lumina LMS</span></div>
        <div><p className="text-4xl font-bold leading-tight">Learn with purpose.<br />Teach with impact.</p><p className="mt-5 max-w-md text-slate-300">A modern learning workspace for focused courses and intelligent assessment.</p></div>
        <p className="text-sm text-slate-500">Secure role-based learning platform</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <form onSubmit={submitForm} className="w-full max-w-sm">
          <div className="mb-8 lg:hidden flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white"><GraduationCap size={22} /></div><span className="font-bold">Lumina LMS</span></div>
          <h1 className="text-3xl font-bold">{isLogin ? 'Welcome back' : 'Create account'}</h1>
          <p className="mt-2 text-sm text-slate-500">{isLogin ? 'Sign in to your learning workspace.' : 'Join Lumina as an instructor or student.'}</p>
          {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="mt-7 space-y-4">
            {!isLogin && <label className="block text-sm font-medium">Full name<input className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-indigo-500" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>}
            <label className="block text-sm font-medium">Email<input type="email" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-indigo-500" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label className="block text-sm font-medium">Password<input type="password" minLength={8} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-indigo-500" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            {!isLogin && <fieldset><legend className="mb-2 text-sm font-medium">I am joining as</legend><div className="grid grid-cols-2 gap-3">{['student', 'instructor'].map((role) => <label key={role} className={`cursor-pointer rounded-xl border p-3 text-center text-sm capitalize ${form.role === role ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-300'}`}><input className="sr-only" type="radio" checked={form.role === role} onChange={() => setForm({ ...form, role })} />{role}</label>)}</div></fieldset>}
          </div>
          <button disabled={busy} className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}</button>
          <p className="mt-5 text-center text-sm text-slate-500">{isLogin ? 'New to Lumina?' : 'Already have an account?' } <a className="font-semibold text-indigo-600" href={isLogin ? '/register' : '/login'}>{isLogin ? 'Create account' : 'Sign in'}</a></p>
        </form>
      </section>
    </main>
  )
}
