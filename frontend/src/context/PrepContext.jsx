import { createContext, useContext, useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
import { QUESTION_CATEGORIES } from '../data/mockData'

const PrepContext = createContext(null)

export function PrepProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [resumeFile, setResumeFile] = useState(null)
  const [extractedProjects, setExtractedProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)

  const refreshProjects = async () => {
    const data = await apiRequest('/projects')
    setExtractedProjects(data.projects || [])
  }

  useEffect(() => {
    let active = true
    apiRequest('/auth/me')
      .then(async (data) => {
        if (!active) return
        setUser(data.user)
        try {
          const projData = await apiRequest('/projects')
          if (active) setExtractedProjects(projData.projects || [])
        } catch {
          if (active) setExtractedProjects([])
        }
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const loginUser = async ({ email, password }) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setUser(data.user)
    await refreshProjects()
    return data.user
  }

  const registerUser = async ({ name, email, password }) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
    setUser(data.user)
    setExtractedProjects([])
    return data.user
  }

  const logoutUser = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } finally {
      setUser(null)
      setResumeFile(null)
      setExtractedProjects([])
      setSelectedProjectId(null)
      setSelectedCategoryId(null)
    }
  }

  const uploadResumePdf = async (file, fileMeta) => {
    const formData = new FormData()
    formData.append('resume', file)

    const data = await apiRequest('/resume/upload', {
      method: 'POST',
      body: formData,
    })

    setResumeFile(fileMeta)
    await refreshProjects()
    setSelectedProjectId(null)
    setSelectedCategoryId(null)
    return data.projects || []
  }

  const deleteProject = async (projectId) => {
    await apiRequest(`/projects/${projectId}`, { method: 'DELETE' })
    setExtractedProjects((prev) => prev.filter((p) => p._id !== projectId))
    if (selectedProjectId === projectId) {
      setSelectedProjectId(null)
    }
  }

  const selectProject = (projectId) => {
    setSelectedProjectId(projectId)
  }

  const selectCategory = (categoryId) => {
    setSelectedCategoryId(categoryId)
  }

  const selectedProject =
    extractedProjects.find((p) => (p._id || p.id) === selectedProjectId) || null

  const selectedCategory =
    QUESTION_CATEGORIES.find((c) => c.id === selectedCategoryId) || null

  return (
    <PrepContext.Provider
      value={{
        user,
        authLoading,
        loginUser,
        registerUser,
        logoutUser,
        resumeFile,
        extractedProjects,
        uploadResumePdf,
        deleteProject,
        selectedProjectId,
        selectedProject,
        selectProject,
        selectedCategoryId,
        selectedCategory,
        selectCategory,
      }}
    >
      {children}
    </PrepContext.Provider>
  )
}

export function usePrep() {
  const context = useContext(PrepContext)
  if (!context) {
    throw new Error('usePrep must be used inside a PrepProvider')
  }
  return context
}
