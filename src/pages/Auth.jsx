import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store'
import { AREAS } from '../lib/seed'

const home = { customer: '/bookings', provider: '/provider', admin: '/admin' }

export default function Auth({ mode }) {
  const { db, user, actions } = useStore()
  const { state } = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer', categoryId: 1, area: AREAS[0] })
  const [errors, setErrors] = useState({})
  const isRegister = mode === 'register'
  if (user) return <Navigate to={state?.from || home[user.role]} replace />

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (isRegister && form.name.trim().length < 2) err.name = 'Enter your name'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = 'Enter a valid email'
    if (isRegister ? !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password) : !form.password)
      err.password = isRegister ? 'At least 8 characters with a letter and a number' : 'Enter your password'
    setErrors(err)
    if (Object.keys(err).length) return
    isRegister ? actions.register(form) : actions.login(form.email, form.password)
  }
  const field = (key, label, type = 'text') => (
    <div>
      <label className="label" htmlFor={key}>{label}</label>
      <input id={key} type={type} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} aria-invalid={!!errors[key]} />
      {errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key]}</p>}
    </div>
  )

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <form className="card space-y-4" onSubmit={submit} noValidate>
        <h1 className="text-2xl font-bold">{isRegister ? 'Create account' : 'Welcome back'}</h1>
        <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Demo app: data stays in this browser. Do not use a real password.</p>
        {isRegister && (
          <div className="grid grid-cols-2 gap-2">
            {['customer', 'provider'].map((r) => (
              <button type="button" key={r} onClick={() => setForm({ ...form, role: r })} className={`btn border capitalize ${form.role === r ? 'border-brand bg-teal-50 text-brand' : 'border-slate-300'}`}>{r}</button>
            ))}
          </div>
        )}
        {isRegister && field('name', form.role === 'provider' ? 'Business name' : 'Your name')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        {isRegister && form.role === 'provider' && (
          <div className="grid grid-cols-2 gap-2">
            <select className="input" aria-label="Category" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {db.categories.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="input" aria-label="Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
              {AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
        )}
        <button className="btn-primary w-full">{isRegister ? 'Sign up' : 'Log in'}</button>
        <p className="text-center text-sm">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link className="font-semibold text-brand" to={isRegister ? '/login' : '/register'} state={state}>{isRegister ? 'Log in' : 'Sign up'}</Link>
        </p>
      </form>
      {!isRegister && (
        <div className="card mt-4">
          <p className="mb-2 text-sm font-semibold text-ink">One-click demo login</p>
          <div className="grid grid-cols-3 gap-2">
            {['customer', 'provider', 'admin'].map((r) => <button key={r} className="btn-outline capitalize" onClick={() => actions.login(`${r}@demo.test`, 'demo1234')}>{r}</button>)}
          </div>
        </div>
      )}
    </div>
  )
}
