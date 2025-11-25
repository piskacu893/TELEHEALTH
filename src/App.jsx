// src/App.jsx (Lengkap dan Benar)

import { Routes, Route } from 'react-router-dom';
import OnboardingPage from './pages/OnboardingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardLayout from './pages/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import AnalisisAIPage from './pages/AnalisisAIPage';
import KlinisPage from './pages/KlinisPage'; 
import DataPasienPage from './pages/DataPasienPage';
import InputDataPage from './pages/InputDataPage';
import TelehealthPage from './pages/TelehealthPage';
import LaporanPage from './pages/LaporanPage';
import ProfilePage from './pages/ProfilePage';

import DetailPasienPage from './pages/DetailPasienPage';

// Import Dashboard RS
import DashboardRSHPage from './pages/DashboardRSHPage';

function App() {
  return (
    <Routes>
      {/* Rute Standar (Tanpa Sidebar) */}
      <Route path="/" element={<OnboardingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Rute Dashboard Puskesmas (Dengan Sidebar) */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} /> 
        <Route path="analisis-ai" element={<AnalisisAIPage />} />
        <Route path="klinis" element={<KlinisPage />} /> 
        <Route path="data-pasien" element={<DataPasienPage />} />
        <Route path="input-data" element={<InputDataPage />} />
        <Route path="telehealth" element={<TelehealthPage />} />
        <Route path="laporan" element={<LaporanPage />} />
        <Route path="profile" element={<ProfilePage />} />
        
        {/* Rute Detail Pasien (di dalam /dashboard) */}
   <Route path="data-pasien/normal/:pasienId" element={<DetailPasienPage />} /> 
        <Route path="data-pasien/waspada/:pasienId" element={<DetailPasienPage />} /> 
        <Route path="data-pasien/risiko-tinggi/:pasienId" element={<DetailPasienPage />} /> 
      </Route>
      {/* Rute Dashboard RS (Tanpa Sidebar) */}
      <Route path="/dashboard-rs" element={<DashboardRSHPage />} />

    </Routes>
  );
}

export default App;