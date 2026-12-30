import { Link, useNavigate } from 'react-router-dom'
import StepProgress from '../components/StepProgress'
import { usePrep } from '../context/PrepContext'

export default function ProjectSelectionPage() {
  const navigate = useNavigate()
  const { extractedProjects, selectedProjectId, selectProject } = usePrep()

  if (extractedProjects.length === 0) {
    return (
      <div className="space-y-6">
        <StepProgress currentStep={2} />
        <div className="rounded-3xl border border-white/10 bg-[#0D1229]/80 p-10 text-center backdrop-blur-md">
          <h1 className="font-display text-3xl text-white">No Projects Loaded Yet</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Upload your resume PDF first so you can pick a project to practice.
          </p>
          <Link to="/upload" className="haven-btn-dark mt-6">
            Go to Resume Upload
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <StepProgress currentStep={2} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
            Step 02 · Single-Project Focus
          </span>
          <h1 className="font-display mt-1.5 text-4xl text-white">
            Choose Your <span className="italic text-indigo-300">Project</span>
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Select strictly one project to drill deeply during this interview session.
          </p>
        </div>
        <span className="haven-pill-indigo">Max 1 selection</span>
      </div>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="sr-only">Extracted resume projects (choose one)</legend>
        {extractedProjects.map((project) => {
          const pid = project._id || project.id
          const isSelected = selectedProjectId === pid
          return (
            <label key={pid} className="block cursor-pointer">
              <div
                className={`h-full rounded-2xl border p-6 backdrop-blur-md transition-all ${
                  isSelected
                    ? 'border-indigo-400/70 bg-indigo-500/15 ring-2 ring-indigo-400/20'
                    : 'border-white/10 bg-[#0D1229]/80 hover:border-indigo-400/35'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="selected-project"
                    value={pid}
                    checked={isSelected}
                    onChange={() => selectProject(pid)}
                    className="h-4 w-4 shrink-0 accent-indigo-400"
                  />
                  <span className={isSelected ? 'haven-pill-indigo' : 'haven-pill-emerald'}>
                    {isSelected ? 'Selected' : 'Available'}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-semibold text-white">
                  {project.name || project.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                  {project.description || project.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(project.techStack || []).map((tech) => (
                    <span key={tech} className="haven-pill-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </label>
          )
        })}
      </fieldset>

      <div className="flex items-center justify-between border-t border-white/10 pt-5">
        <Link to="/upload" className="text-sm font-medium text-[#94A3B8] hover:text-white">
          ← Back to Resume Upload
        </Link>
        <button
          type="button"
          disabled={!selectedProjectId}
          onClick={() => navigate('/select-category')}
          className="haven-btn-dark px-6"
        >
          Continue to Tracks →
        </button>
      </div>
    </div>
  )
}
