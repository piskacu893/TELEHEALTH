// src/pages/OnboardingPage.jsx

import React from 'react';
import styles from '../css/OnboardingPage.module.css';
import logo from '../assets/div.svg';
import { useNavigate } from 'react-router-dom'; // <-- 1. IMPORT useNavigate

function OnboardingPage() {
  
  const navigate = useNavigate(); // <-- 2. INISIALISASI hook-nya

  const handleStart = () => {
    // 3. GANTI console.log dengan navigate()
    navigate('/login'); 
  };

  return (
    <div className={styles.container}>
      <main className={styles.mainContent}>
        <img src={logo} alt="VITA-Scan Logo" className={styles.logo} />
        
        <h1 className={styles.title}>VITA-Scan</h1>
        
        <p className={styles.tagline}>
          Vigiliansi, Identifikasi, Tracking, Aktivasi Scan untuk Pemantauan Pertumbuhan Janin Berbasis AI
        </p>
        
        <button className={styles.startButton} onClick={handleStart}>
          Mulai
        </button>
      </main>
      
      <footer className={styles.footer}>
        <p>Deteksi risiko IUGR berbasis AI untuk puskesmas</p>
      </footer>
    </div>
  );
}

export default OnboardingPage;