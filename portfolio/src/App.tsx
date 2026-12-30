import PageTransition from './components/PageTransition'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import ScrollToHash from './components/ScrollToHash'
import { I18nProvider } from './features/i18n/I18nProvider'

import HomePage from './pages/HomePage'
import FrameworksPage from './pages/FrameworksPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectArchitecturePage from './pages/ProjectArchitecturePage'
import AdminPage from './pages/AdminPage'

function PublicOnly({ children }: { children: ReactNode }) {
  return useLocation().pathname.startsWith('/admin') ? null : <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <ScrollToHash />
        <div className="relative bg-[#f6f3ec] min-h-screen">
          <PublicOnly><Navbar /></PublicOnly>

          <main className="site">
            <PageTransition><Routes>
              {/* Page d'accueil */}
              <Route path="/" element={<HomePage />} />

              <Route path="/frameworks" element={<FrameworksPage />} />

              <Route path="/admin" element={<AdminPage />} />

              {/* Page détail projet */}
              <Route path="/project/:slug" element={<ProjectDetailPage />} />

              {/* ⭐ Page architecture projet */}
              <Route
                path="/project/:slug/architecture"
                element={<ProjectArchitecturePage />}
              />
            </Routes></PageTransition>
          </main>

          <PublicOnly><Footer /></PublicOnly>
          <PublicOnly><WhatsAppButton /></PublicOnly>
        </div>
      </I18nProvider>
    </BrowserRouter>
  )
}
