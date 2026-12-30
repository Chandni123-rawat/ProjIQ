import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePrep } from '../context/PrepContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { loginUser } = usePrep()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter both email and password.')
      return
    }

    try {
      setSubmitting(true)
      await loginUser({ email: email.trim(), password })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="rounded-3xl border border-white/10 bg-[#0D1229]/85 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-10">
        <span className="haven-pill-indigo">Welcome back</span>
        <h1 className="font-display mt-4 text-4xl leading-tight text-white">
          Sign in to <span className="italic text-indigo-300">ProjIQ</span>
        </h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Continue preparing for interviews based on your resume projects.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#CBD5E1]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="haven-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#CBD5E1]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="haven-input mt-1.5"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="haven-btn-dark mt-2 w-full py-3"
          >
            {submitting ? 'Signing in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#94A3B8]">
          New to ProjIQ?{' '}
          <Link to="/register" className="font-semibold text-indigo-300 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
