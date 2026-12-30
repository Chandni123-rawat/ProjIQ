import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePrep } from '../context/PrepContext'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { registerUser } = usePrep()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      setSubmitting(true)
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      })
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
        <span className="haven-pill-indigo">Get started</span>
        <h1 className="font-display mt-4 text-4xl leading-tight text-white">
          Create your <span className="italic text-indigo-300">account</span>
        </h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Start practicing project-grounded technical interviews.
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
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#CBD5E1]">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="haven-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#CBD5E1]">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="haven-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#CBD5E1]">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="haven-input mt-1.5"
            />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#CBD5E1]">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="haven-input mt-1.5"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="haven-btn-dark mt-2 w-full py-3"
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#94A3B8]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-300 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
