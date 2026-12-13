import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { Alert } from './Feedback'
import { Logo } from './Navbar'

const PERKS = ['Book tickets in a few taps', 'Cancel any time before the event starts', 'Keep every ticket in one place']

export default function AuthForm({ title, button, fields, validate, onSubmit, footer }) {
  const { user } = useAuth()
  const { state } = useLocation()
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, ''])))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={state?.from ?? '/'} replace />

  const submit = async (e) => {
    e.preventDefault()
    const missing = Object.values(values).some((value) => !value.trim())
    const problem = missing ? 'Fill in every field.' : validate?.(values) ?? ''
    setError(problem)
    if (problem) return
    setBusy(true)
    try {
      await onSubmit(values)
    } catch (failure) {
      setError(errorMessage(failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-x py-10 sm:py-16">
      <div className="reveal mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-line bg-surface/70 shadow-2xl shadow-black/40 backdrop-blur md:grid-cols-5">
        <aside className="relative hidden flex-col justify-between overflow-hidden p-8 md:col-span-2 md:flex">
          <img src={`${import.meta.env.BASE_URL}events/music-1.svg`} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/20" />
          <Logo className="relative" />
          <div className="relative space-y-4">
            <p className="font-display text-3xl leading-tight font-extrabold">Your next great night starts here.</p>
            <ul className="space-y-2 text-sm text-ink/85">
              {PERKS.map((perk) => <li key={perk} className="flex gap-2"><span className="text-sun">&#10003;</span>{perk}</li>)}
            </ul>
          </div>
        </aside>
        <div className="p-6 sm:p-10 md:col-span-3">
          <h1 className="font-display text-3xl font-extrabold">{title}</h1>
          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {fields.map(({ name, label, ...input }) => (
              <label key={name} className="field">
                {label}
                <input {...input} value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
              </label>
            ))}
            <Alert>{error}</Alert>
            <button className="btn-primary w-full !py-3" disabled={busy}>{button}</button>
          </form>
          <p className="mt-6 text-sm text-muted">
            {footer.text} <Link className="font-semibold text-sun hover:underline" to={footer.to} state={state}>{footer.link}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
