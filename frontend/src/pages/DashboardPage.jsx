import { Link } from 'react-router-dom'
import { usePrep } from '../context/PrepContext'

export default function DashboardPage() {
  const {
    user,
    resumeFile,
    extractedProjects,
    selectedProject,
    selectedCategory,
    selectProject,
  } = usePrep()

  const steps = [
    {
      id: 1,
      title: 'Upload Resume PDF',
      done: Boolean(resumeFile) || extractedProjects.length > 0,
      summary: resumeFile
        ? `${resumeFile.name} · ${extractedProjects.length} project(s)`
        : extractedProjects.length > 0
          ? `${extractedProjects.length} saved project(s) available`
          : 'Upload a PDF to extract your projects',
      to: '/upload',
      cta: extractedProjects.length > 0 ? 'Manage' : 'Upload',
    },
    {
      id: 2,
      title: 'Select 1 Project',
      done: Boolean(selectedProject),
      summary: selectedProject
        ? selectedProject.name || selectedProject.title
        : 'Pick strictly one project per session',
      to: '/select-project',
      cta: selectedProject ? 'Change' : 'Select',
    },
    {
      id: 3,
      title: 'Select 1 Track',
      done: Boolean(selectedCategory),
      summary: selectedCategory
        ? selectedCategory.title
        : 'Fundamentals, Backend, or System Architecture',
      to: '/select-category',
      cta: selectedCategory ? 'Change' : 'Select',
    },
    {
      id: 4,
      title: 'Generate Questions',
      done: Boolean(selectedProject && selectedCategory),
      summary:
        selectedProject && selectedCategory
          ? 'Ready to stream live questions'
          : 'Complete steps 1–3 to unlock',
      to: '/questions',
      cta: 'Open Studio',
    },
  ]

  const completedCount = steps.filter((s) => s.id <= 3 && s.done).length
  const readinessPct = Math.round((completedCount / 3) * 100)
  const isReady = Boolean(selectedProject && selectedCategory)

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
            Preparation Dashboard
          </span>
          <h1 className="font-display mt-2 text-4xl leading-tight text-white sm:text-5xl">
            {user ? (
              <>
                Welcome back, <span className="italic text-indigo-300">{user.name}</span>
              </>
            ) : (
              <>
                Your Prep <span className="italic text-indigo-300">Overview</span>
              </>
            )}
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Work through each step cleanly to launch your next project-grounded mock interview.
          </p>
        </div>

        <div className="w-full rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#12183A]/90 to-[#0B1026]/90 p-5 text-white shadow-[0_12px_36px_rgba(79,70,229,0.2)] backdrop-blur-md lg:w-80">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold tracking-wider text-indigo-300 uppercase">
              Session Readiness
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white">
              {completedCount} / 3 Ready
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-4xl font-semibold tracking-tight">{readinessPct}%</span>
            <span className="text-xs text-[#94A3B8]">
              {isReady ? 'Ready to stream' : 'In progress'}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-400 transition-all duration-500"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#151B3E]/90 via-[#0F1430]/90 to-[#1A153A]/85 p-7 backdrop-blur-md">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <span className="haven-pill-indigo">Active Session</span>
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {selectedProject
                    ? selectedProject.name || selectedProject.title
                    : 'No project selected yet'}
                </h2>
                <p className="text-sm text-[#CBD5E1]">
                  {selectedCategory
                    ? `Track: ${selectedCategory.title}`
                    : 'Upload your resume and select a project + track to begin.'}
                </p>
                {selectedProject && Array.isArray(selectedProject.techStack) && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedProject.techStack.map((tech) => (
                      <span key={tech} className="haven-pill-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-2">
                <Link
                  to={isReady ? '/questions' : '/upload'}
                  className="haven-btn-dark px-6 py-3 whitespace-nowrap"
                >
                  {isReady ? 'Open Studio →' : 'Start Setup →'}
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D1229]/80 p-6 backdrop-blur-md">
            <h3 className="text-base font-semibold text-white">Preparation Checklist</h3>
            <div className="mt-4 space-y-3">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
                    step.done
                      ? 'border-indigo-400/35 bg-indigo-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        step.done
                          ? 'bg-indigo-400 text-[#050816]'
                          : 'border border-white/15 bg-white/[0.05] text-[#94A3B8]'
                      }`}
                    >
                      {step.done ? (
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        step.id
                      )}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">{step.title}</div>
                      <div className="text-xs text-[#94A3B8]">{step.summary}</div>
                    </div>
                  </div>
                  <Link
                    to={step.to}
                    className="haven-btn-outline self-start px-4 py-1.5 text-xs sm:self-center"
                  >
                    {step.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-[#0D1229]/80 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Saved Projects</h3>
              <span className="haven-pill-emerald">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {extractedProjects.length} Active
              </span>
            </div>

            {extractedProjects.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                {extractedProjects.map((project) => {
                  const pid = project._id || project.id
                  const isActive = (selectedProject?._id || selectedProject?.id) === pid
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => selectProject(pid)}
                      className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                        isActive
                          ? 'border-indigo-400/50 bg-indigo-500/15'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-white">
                          {project.name || project.title}
                        </span>
                        {isActive && (
                          <span className="shrink-0 text-[10px] font-semibold text-indigo-300">
                            Selected
                          </span>
                        )}
                      </div>
                      <div className="mt-1 truncate text-[11px] text-[#94A3B8]">
                        {(project.techStack || []).slice(0, 3).join(' · ')}
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
                No extracted projects yet. Upload your resume PDF to get started.
              </p>
            )}

            <Link
              to="/upload"
              className="mt-4 block text-center text-xs font-semibold text-indigo-300 hover:underline"
            >
              + Upload / refresh resume
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0D1229]/80 p-6 backdrop-blur-md">
            <h3 className="text-sm font-semibold text-white">Session Guardrails</h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                <dt className="text-[#94A3B8]">Resume Extractions</dt>
                <dd className="font-semibold text-white">3 / 15m</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                <dt className="text-[#94A3B8]">Question Streams</dt>
                <dd className="font-semibold text-white">5 / 15m</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5">
                <dt className="text-[#94A3B8]">PDF Persistence</dt>
                <dd className="font-semibold text-emerald-300">RAM-only</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
