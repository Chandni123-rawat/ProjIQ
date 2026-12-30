import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { PrepProvider } from './context/PrepContext'
import CategorySelectionPage from './pages/CategorySelectionPage'
import DashboardPage from './pages/DashboardPage'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import ProjectSelectionPage from './pages/ProjectSelectionPage'
import QuestionsPage from './pages/QuestionsPage'
import RegisterPage from './pages/RegisterPage'
import ResumeUploadPage from './pages/ResumeUploadPage'

export default function App() {
  return (
    <PrepProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/upload" element={<ResumeUploadPage />} />
            <Route path="/select-project" element={<ProjectSelectionPage />} />
            <Route path="/select-category" element={<CategorySelectionPage />} />
            <Route path="/questions" element={<QuestionsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </PrepProvider>
  )
}
