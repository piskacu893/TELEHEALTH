// src/pages/DashboardPage.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from '../css/Dashboard.module.css';
import PatientTrendChart from '../components/PatientTrendChart'; // Import Chart
import { FaHeartbeat, FaCalendarAlt, FaBrain, FaBolt } from 'react-icons/fa';
import { FiCpu } from 'react-icons/fi';

function DashboardPage() {
  const navigate = useNavigate();
  
  // State
  const [stats, setStats] = useState({
    total_pasien: 0,
    risiko_tinggi: 0,
    konsultasi_hari_ini: 0,
    analisis_hari_ini: 0,
    recent_patients: [],
    chart_data: null // <-- TAMBAHAN DATA CHART
  });
  
  const [userName, setUserName] = useState("Dokter");

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setUserName(user.nama || "Dokter");
    }

    const fetchStats = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/api/dashboard-stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Gagal mengambil data dashboard:", error);
      }
    };

    fetchStats();
    // const interval = setInterval(fetchStats, 30000); // Auto refresh
    // return () => clearInterval(interval);
  }, []);

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    if (diffInSeconds < 60) return "Baru saja";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} menit lalu`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} jam lalu`;
    return `${Math.floor(diffInSeconds / 86400)} hari lalu`;
  };
  
  const getPatientLink = (patient) => {
    if (patient.status === 'Normal') return `/dashboard/data-pasien/normal/${patient.id}`;
    if (patient.status === 'Perlu Perhatian') return `/dashboard/data-pasien/waspada/${patient.id}`;
    return `/dashboard/data-pasien/risiko-tinggi/${patient.id}`;
  };

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <>
      <header className={styles.header}>
        <div>
          <h2>Dashboard VITA-Scan</h2>
          <p>Selamat datang kembali, {userName}</p>
        </div>
        <div className={styles.headerDate}>
          <p>Hari ini</p>
          <strong>{today}</strong>
        </div>
      </header>

      {/* STAT CARDS */}
      <div className={styles.statCardsGrid}>
        <div className={`${styles.statCard} ${styles.statCardGreen}`}>
          <div><p>Total Pasien (Bulan Ini)</p><strong>{stats.total_pasien}</strong></div>
        </div>
        <div className={`${styles.statCard} ${styles.statCardRed}`}>
          <div><p>Risiko Tinggi (Pasien)</p><strong>{stats.risiko_tinggi}</strong></div>
          <FaHeartbeat className={styles.statIcon} />
        </div>
        <div className={`${styles.statCard} ${styles.statCardBlue}`}>
          <div><p>Konsultasi Hari Ini</p><strong>{stats.konsultasi_hari_ini}</strong></div>
          <FaCalendarAlt className={styles.statIcon} />
        </div>
        <div className={`${styles.statCard} ${styles.statCardPurple}`}>
          <div><p>Analisis AI (Hari Ini)</p><strong>{stats.analisis_hari_ini}</strong></div>
          <FaBrain className={styles.statIcon} />
        </div>
      </div>

      <div className={styles.contentGrid}>
        {/* CHART CONTAINER */}
        <div className={styles.chartContainer}>
          <div className={styles.chartHeader}>
            <strong>Tren Kunjungan Pasien (Bulan Ini)</strong>
            <p>{stats.total_pasien}</p>
          </div>
          {/* PASSING DATA KE CHART */}
          <PatientTrendChart chartData={stats.chart_data} />
        </div>
        
        <div className={styles.analysisBox}>
          <strong>Analisis</strong>
          <button className={styles.analysisButton} onClick={() => navigate('/dashboard/analisis-ai')}><FiCpu /> Analisis AI</button>
          <button className={styles.analysisButtonSecondary} onClick={() => navigate('/dashboard/klinis')}><FaBolt /> Klinis</button>
        </div>
      </div>

      <div className={styles.patientList}>
        <h3>Pasien Baru (Terakhir Input)</h3>
        {stats.recent_patients.length > 0 ? (
            stats.recent_patients.map((patient) => (
              <div className={styles.patientRow} key={patient.id}>
                <div className={styles.patientInfo}>
                  <div className={styles.patientAvatar}>{patient.name.charAt(0)}</div>
                  <div><strong>{patient.name}</strong><p>{patient.age} • {getTimeAgo(patient.time)}</p></div>
                </div>
                <div className={styles.patientStatus}>
                  <span className={`${styles.statusTag} ${styles[patient.color]}`}>{patient.status}</span>
                  <Link to={getPatientLink(patient)} className={styles.detailLink}><span>Lihat</span><span>detail</span></Link>
                </div>
              </div>
            ))
        ) : (
            <p style={{color: '#888', fontStyle: 'italic'}}>Belum ada data pasien baru.</p>
        )}
      </div>
    </>
  );
}

export default DashboardPage;