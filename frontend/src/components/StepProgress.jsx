import { Link } from 'react-router-dom'
import { usePrep } from '../context/PrepContext'

const STEPS = [
  { id: 1, label: 'Resume PDF', path: '/upload' },
  { id: 2, label: 'Select Project', path: '/select-project' },
  { id: 3, label: 'Select Track', path: '/select-category' },
  { id: 4, label: 'Studio', path: '/questions' },
]

export default function StepProgress({ currentStep }) {
  const { extractedProjects, selectedProjectId, selectedCategoryId } = usePrep()

  const isStepReachable = (stepId) => {
    if (stepId === 1) return true
    if (stepId === 2) return extractedProjects.length > 0
    if (stepId === 3) return Boolean(selectedProjectId)
    if (stepId === 4) return Boolean(selectedProjectId && selectedCategoryId)
    return false
  }

  return (
    <nav aria-label="Interview preparation workflow" className="mb-8">
      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STEPS.map((step) => {
          const isCurrent = step.id === currentStep
          const isCompleted = step.id < currentStep
          const reachable = isStepReachable(step.id)

          const inner = (
            <div
              className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium backdrop-blur-md transition-all sm:text-[13px] ${
                isCurrent
                  ? 'border-indigo-400/50 bg-indigo-500/15 text-white shadow-[0_0_20px_rgba(99,102,241,0.18)]'
                  : isCompleted
                    ? 'border-white/15 bg-[#0D1229]/80 text-[#E5E7EB] hover:border-white/25'
                    : 'border-white/[0.06] bg-white/[0.02] text-[#64748B]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  isCurrent
                    ? 'bg-indigo-400 text-[#050816]'
                    : isCompleted
                      ? 'bg-white text-[#050816]'
                      : 'bg-white/10 text-[#64748B]'
                }`}
              >
                {isCompleted ? (
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.id
                )}
              </span>
              <span className="truncate">{step.label}</span>
            </div>
          )

          return (
            <li key={step.id}>
              {reachable ? (
                <Link to={step.path} className="block focus:outline-none">
                  {inner}
                </Link>
              ) : (
                inner
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
