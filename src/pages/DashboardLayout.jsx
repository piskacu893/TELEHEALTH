// src/pages/DashboardLayout.jsx (Logic Mobile Menu)

import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom'; 
import Sidebar from '../components/Sidebar';
import styles from '../css/Dashboard.module.css';
import { FiMenu } from 'react-icons/fi'; // Pastikan install react-icons

// Fungsi helper
function getActiveMenu(pathname) {
  if (pathname === '/dashboard' || pathname.includes('/dashboard/klinis')) return 'Dashboard';
  if (pathname.includes('/dashboard/data-pasien')) return 'Data Pasien';
  if (pathname.includes('/dashboard/input-data')) return 'Input Data';
  if (pathname.includes('/dashboard/analisis-ai')) return 'Analisis AI';
  if (pathname.includes('/dashboard/telehealth')) return 'Telehealth';
  if (pathname.includes('/dashboard/laporan')) return 'Laporan';
  if (pathname.includes('/dashboard/profile')) return 'Profile';
  return 'Dashboard';
}

function DashboardLayout() {
  // 1. STATE UNTUK MENU MOBILE
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const location = useLocation();
  const activeMenu = getActiveMenu(location.pathname);

  // Fungsi Toggle (Buka/Tutup)
  const toggleMobileMenu = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  // Fungsi Tutup Menu (Saat klik Link atau Backdrop)
  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  return (
    <div className={styles.layoutContainer}>
      
      {/* 2. TOMBOL HAMBURGER (Muncul di HP via CSS) */}
      <button className={styles.mobileToggle} onClick={toggleMobileMenu}>
        <FiMenu />
      </button>

      {/* 3. BACKDROP (Layar gelap saat menu buka) */}
      <div 
        className={`${styles.backdrop} ${isMobileOpen ? styles.show : ''}`} 
        onClick={closeMobileMenu}
      ></div>

      {/* 4. SIDEBAR (Terima props isMobileOpen) */}
      <Sidebar 
        activeMenu={activeMenu} 
        isMobileOpen={isMobileOpen}
        onClose={closeMobileMenu}
      />

      <main className={styles.mainContent}>
        <Outlet /> 
      </main>
    </div>
  );
}

export default DashboardLayout;