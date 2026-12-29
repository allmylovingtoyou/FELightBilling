import IpAddresses from './pages/IpAddresses'
import { Routes, Route, Navigate } from 'react-router'
import Houses from './pages/Houses'
import Tariffs from './pages/Tariffs'
import Services from './pages/Services'
import Clients from './pages/Clients'
import Payments from './pages/Payments'
import Accruals from './pages/Accruals'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/clients" replace />} />
      <Route path="/houses/:id?" element={<Houses />} />
      <Route path="/tariffs/:id?" element={<Tariffs />} />
      <Route path="/services/:id?" element={<Services />} />
      <Route path="/clients/:id?" element={<Clients />} />
      <Route path="/payments" element={<Payments />} />
      <Route path="/ip-addresses" element={<IpAddresses />} />
      <Route path="/accruals" element={<Accruals />} />
      <Route path="*" element={<h3>Страница не найдена</h3>} />
    </Routes>
  )
}
