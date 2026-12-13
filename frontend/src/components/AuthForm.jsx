import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { Alert } from './Feedback'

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
    <div className="mx-auto max-w-sm rounded-2xl bg-white p-6 shadow-lg shadow-ink/10">
      <h1 className="font-display text-2xl font-extrabold">{title}</h1>
      <form onSubmit={submit} noValidate className="mt-4 space-y-4">
        {fields.map(({ name, label, ...input }) => (
          <label key={name} className="field">
            {label}
            <input {...input} value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
          </label>
        ))}
        <Alert>{error}</Alert>
        <button className="btn-primary w-full" disabled={busy}>{button}</button>
      </form>
      <p className="mt-4 text-sm text-ink/70">
        {footer.text} <Link className="font-semibold underline" to={footer.to} state={state}>{footer.link}</Link>
      </p>
    </div>
  )
}
