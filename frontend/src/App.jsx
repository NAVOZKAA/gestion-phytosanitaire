import { useState } from 'react'
import './App.css'
import Dashboard from './pages/Dashboard'
import Cultures from './pages/Cultures'
import Maladies from './pages/Maladies'
import Traitements from './pages/Traitements'
import Applications from './pages/Applications'
import Historiques from './pages/Historiques'
import Alertes from './pages/Alertes'
import Users from './pages/Users'
import Login from './pages/Login'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from "./components/ProtectedRoute"

function App() {
  const [applications, setApplications] = useState([]);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
          <Route path='/' index element={<Dashboard />} />
          <Route path='/cultures' element={<Cultures />} />
          <Route path='/maladies' element={<Maladies />} />
          <Route path='/traitements' element={<Traitements />} />
          <Route path='/applications' element={<Applications applications={applications} setApplications={setApplications} />} />
          <Route path='/historiques' element={<Historiques applications={applications} />} />
          <Route path='/alertes' element={<Alertes />} />
          <Route path='/users' element={<Users />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
