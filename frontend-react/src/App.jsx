import { Navigate, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Autres from './pages/Autres'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import ListeDivorce from './pages/ListeDivorce'
import ListeDossier from './pages/ListeDossier'
import ListeMariage from './pages/ListeMariage'
import TableauDeBordGestionCaisseUneCommune from './pages/TableauDeBordGestionCaisseUneCommune'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="dossiers" element={<ListeDossier />} />
          <Route path="mariages" element={<ListeMariage />} />
          <Route path="divorces" element={<ListeDivorce />} />
          <Route path="caisse" element={<TableauDeBordGestionCaisseUneCommune />} />
          <Route path="autres" element={<Autres />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
