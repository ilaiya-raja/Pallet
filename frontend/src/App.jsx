import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ReceiptEntry from './pages/ReceiptEntry';
import FifoDashboard from './pages/FifoDashboard';
import Inventory from './pages/Inventory';
import Issuance from './pages/Issuance';
import Reports from './pages/Reports';
import ActivityLog from './pages/ActivityLog';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<ReceiptEntry />} />
          <Route path="/dashboard" element={<FifoDashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/issuance" element={<Issuance />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/logs" element={<ActivityLog />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
