import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import styled from 'styled-components'
import ResourcesList from './pages/ResourcesList'
import ResourceOverview from './pages/ResourceOverview'
import ResourceDetails from './pages/ResourceDetails'
import BasicInfo from './pages/BasicInfo'
import ProjectDetails from './pages/ProjectDetails'

function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Navigate to="/resources" replace />} />
          <Route path="/resources" element={<ResourcesList />} />
          <Route path="/resources/:id" element={<ResourceOverview />} />
          <Route path="/resources/:id/details" element={<ResourceDetails />} />
          <Route path="/resources/:id/basic-info" element={<BasicInfo />} />
          <Route path="/resources/:id/project-details" element={<ProjectDetails />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}

const AppShell = styled.div`
  min-height: 100vh;
  padding: 24px;
`

export default App
