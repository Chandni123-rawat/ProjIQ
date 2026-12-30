import { Link, useNavigate } from 'react-router-dom'
import StepProgress from '../components/StepProgress'
import { usePrep } from '../context/PrepContext'
import { QUESTION_CATEGORIES } from '../data/mockData'

export default function CategorySelectionPage() {
  const navigate = useNavigate()
  const { selectedProject, selectedCategoryId, selectCategory } = usePrep()

  if (!selectedProject) {
    return (
      <div className="space-y-6">
        <StepProgress currentStep={3} />
        <div className="rounded-3xl border border-white/10 bg-[#0D1229]/80 p-10 text-center backdrop-blur-md">
          <h1 className="font-display text-3xl text-white">Select a Project First</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Choose one project before selecting an interview track.
          </p>
          <Link to="/select-project" className="haven-btn-dark mt-6">
            Go to Project Selection
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <StepProgress currentStep={3} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
            Step 03 · Single-Track Focus
          </span>
          <h1 className="font-display mt-1.5 text-4xl text-white">
            Pick Your <span className="italic text-indigo-300">Interview</span> Track
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Active project:{' '}
            <span className="font-semibold text-white">
              {selectedProject.name || selectedProject.title}
            </span>
          </p>
        </div>
        <span className="haven-pill-indigo">Max 1 track</span>
      </div>

      <fieldset className="grid gap-5 md:grid-cols-3">
        <legend className="sr-only">Interview question categories (choose one)</legend>
        {QUESTION_CATEGORIES.map((category, idx) => {
          const isSelected = selectedCategoryId === category.id
          return (
            <label key={category.id} className="block cursor-pointer">
              <div
                className={`flex h-full flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-all ${
                  isSelected
                    ? 'border-indigo-400/70 bg-indigo-500/15 ring-2 ring-indigo-400/20'
                    : 'border-white/10 bg-[#0D1229]/80 hover:border-indigo-400/35'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={idx === 1 ? 'haven-pill-amber' : idx === 2 ? 'haven-pill-emerald' : 'haven-pill-indigo'}>
                      Track 0{idx + 1}
                    </span>
                    <input
                      type="radio"
                      name="selected-category"
                      value={category.id}
                      checked={isSelected}
                      onChange={() => selectCategory(category.id)}
                      className="h-4 w-4 shrink-0 accent-indigo-400"
                    />
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-white">
                    {category.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {category.description}
                  </p>
                </div>

                <div className="mt-5 rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3.5">
                  <div className="text-[10px] font-semibold tracking-wider text-indigo-300 uppercase">
                    Key Focus Areas
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#CBD5E1]">
                    {category.focusPoints.map((pt) => (
                      <li key={pt}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </label>
          )
        })}
      </fieldset>

      <div className="flex items-center justify-between border-t border-white/10 pt-5">
        <Link to="/select-project" className="text-sm font-medium text-[#94A3B8] hover:text-white">
          ← Back to Projects
        </Link>
        <button
          type="button"
          disabled={!selectedCategoryId}
          onClick={() => navigate('/questions')}
          className="haven-btn-dark px-6"
        >
          Open Studio →
        </button>
      </div>
    </div>
  )
}
