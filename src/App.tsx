import { Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import { ToastViewport } from './components/ui'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import Processing from './pages/Processing'
import Meetings from './pages/Meetings'
import Transcript from './pages/Transcript'
import Summary from './pages/Summary'
import Intelligence from './pages/Intelligence'
import TaskDetail from './pages/TaskDetail'
import Review from './pages/Review'
import Memory from './pages/Memory'
import Conflicts from './pages/Conflicts'
import Tasks from './pages/Tasks'
import Project from './pages/Project'
import Analytics from './pages/Analytics'
import Assistant from './pages/Assistant'
import Notifications from './pages/Notifications'
import Integrations from './pages/Integrations'
import Agents from './pages/Agents'
import Settings from './pages/Settings'
import Team from './pages/Team'
import Audit from './pages/Audit'
import DesignSystem from './pages/DesignSystem'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="upload" element={<Upload />} />
          <Route path="processing" element={<Processing />} />
          <Route path="meetings" element={<Meetings />} />
          <Route path="meetings/:id" element={<Transcript />} />
          <Route path="meetings/:id/summary" element={<Summary />} />
          <Route path="intelligence" element={<Intelligence />} />
          <Route path="review" element={<Review />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/:id" element={<TaskDetail />} />
          <Route path="projects/:id" element={<Project />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="memory" element={<Memory />} />
          <Route path="conflicts" element={<Conflicts />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="integrations" element={<Integrations />} />
          <Route path="agents" element={<Agents />} />
          <Route path="settings" element={<Settings />} />
          <Route path="team" element={<Team />} />
          <Route path="audit" element={<Audit />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastViewport />
    </>
  )
}
