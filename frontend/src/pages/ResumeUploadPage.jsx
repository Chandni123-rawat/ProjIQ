import { useState } from 'react'
import { Link } from 'react-router-dom'
import StepProgress from '../components/StepProgress'
import { usePrep } from '../context/PrepContext'

function formatBytes(bytes) {
  if (!bytes) return '0 KB'
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

export default function ResumeUploadPage() {
  const { user, resumeFile, extractedProjects, uploadResumePdf, deleteProject } =
    usePrep()
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = async (file) => {
    setError('')
    if (!file) return

    if (!user) {
      setError('Please log in or register before uploading your resume.')
      return
    }

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

    if (!isPdf) {
      setError('Please select a valid PDF file (.pdf).')
      return
    }

    try {
      setUploading(true)
      await uploadResumePdf(file, {
        name: file.name,
        sizeLabel: formatBytes(file.size),
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <StepProgress currentStep={1} />

      {!user && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-5 py-3.5 text-sm text-amber-200 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>Please log in to upload a resume PDF and save extracted projects.</span>
          <Link to="/login" className="font-semibold underline">
            Go to login →
          </Link>
        </div>
      )}

      <div className="rounded-3xl border border-white/10 bg-[#0D1229]/80 p-7 backdrop-blur-md sm:p-9">
        <span className="text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
          Step 01 · In-Memory Extraction
        </span>
        <h1 className="font-display mt-2 text-4xl leading-tight text-white">
          Upload your <span className="italic text-indigo-300">resume</span> PDF
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#94A3B8]">
          Your PDF is parsed strictly in memory to extract structured project entries. The raw file is never permanently stored.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
          className={`mt-7 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/15'
              : 'border-white/15 bg-white/[0.02] hover:border-indigo-400/40'
          }`}
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0l-4 4m4-4l4 4M4 17v1a2 2 0 002 2h12a2 2 0 002-2v-1" />
            </svg>
          </div>

          <p className="text-sm font-semibold text-white">
            {uploading
              ? 'Extracting projects from your resume...'
              : 'Drag and drop your resume PDF here'}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Selectable-text PDF only · Max 5 MB · 3 extractions / 15 min
          </p>

          <label
            className={`mt-6 ${
              uploading
                ? 'haven-btn-outline cursor-not-allowed opacity-55'
                : 'haven-btn-dark cursor-pointer px-6'
            }`}
          >
            {uploading ? 'Processing PDF...' : 'Choose PDF File'}
            <input
              type="file"
              accept=".pdf,application/pdf"
              disabled={uploading}
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        </div>

        {resumeFile && (
          <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-semibold text-white">{resumeFile.name}</span>
              <span className="ml-2 text-xs text-[#CBD5E1]">({resumeFile.sizeLabel})</span>
            </div>
            <span className="text-xs font-semibold text-emerald-300">
              {extractedProjects.length} project(s) extracted
            </span>
          </div>
        )}
      </div>

      {extractedProjects.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Showing {extractedProjects.length} extracted project(s)
              </h2>
              <p className="text-sm text-[#94A3B8]">
                Review your projects below, then select strictly one in the next step.
              </p>
            </div>
            <Link to="/select-project" className="haven-btn-dark px-6">
              Continue to Projects →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {extractedProjects.map((project) => {
              const pid = project._id || project.id
              return (
                <div
                  key={pid}
                  className="haven-card flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="haven-pill-emerald">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Extracted
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteProject(pid)}
                        className="text-xs font-medium text-[#64748B] transition-colors hover:text-rose-400"
                        title="Delete project"
                      >
                        Remove
                      </button>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      {project.name || project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                      {project.description || project.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
                    {(project.techStack || []).map((tech) => (
                      <span key={tech} className="haven-pill-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
