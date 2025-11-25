// src/pages/KlinisPage.jsx (Stat Card Diperbarui)

import React from 'react';
import styles from '../css/KlinisPage.module.css';
import AncDeteksiChart from '../components/AncDeteksiChart';

// --- 1. PERBARUI IMPOR IKON ---
import { 
  FiUpload, FiExternalLink, FiCheckCircle, FiAlertTriangle, 
  FiUsers, FiMapPin, FiActivity, FiTrendingUp
} from 'react-icons/fi';
import { FaBolt, FaFingerprint } from 'react-icons/fa'; // Tambahkan FaFingerprint
// --- BATAS PERUBAHAN ---

// Data Dummy
const sebaranData = [
  { nama: 'Beji', kasus: 25, total: 180, risiko: 13.9, icon: 'Yellow' },
  { nama: 'Pancoran mas', kasus: 25, total: 180, risiko: 13.9, icon: 'Yellow' },
  { nama: 'Tanah Baru', kasus: 25, total: 180, risiko: 13.9, icon: 'Yellow' },
  { nama: 'Sawangan', kasus: 25, total: 180, risiko: 13.9, icon: 'Yellow' },
  { nama: 'Tirta Jaya', kasus: 25, total: 180, risiko: 13.9, icon: 'Yellow' },
];

const risikoData = [
  { nama: '1. TFU Slope &lt; 0.5', persen: 60, color: 'Red' },
  { nama: '2. EFW Ratio &lt; 0.85', persen: 55, color: 'Red' },
  { nama: '3. Maternal BMI &lt; 18.5', persen: 50, color: 'Orange' },
  { nama: '4. Hipertensi', persen: 44, color: 'Orange' },
  { nama: '5. Riwayat IUGR', persen: 40, color: 'Orange' },
];

function KlinisPage() {
  return (
    <div className={styles.pageContainer}>
      
      {/* 1. HEADER (Aman) */}
      <div className={styles.headerCard}>
        <header className={styles.header}>
          <div className={styles.headerTitle}>
            <h1>Analisis Klinis Agregat</h1>
            <p>Monitoring statistik dan performa AI tingkat Puskesmas</p>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.exportButton}>
              <FiUpload /> Export PDF
            </button>
            <button className={styles.iconButton}>
              <FiExternalLink />
            </button>
          </div>
        </header>
        <div className={styles.headerFilters}>
          <select className={styles.filterSelect}>
            <option>Mingguan</option>
            <option>Bulanan</option>
          </select>
          <select className={styles.filterSelect}>
            <option>Depok</option>
            <option>Beji</option>
          </select>
        </div>
      </div>
      

      {/* --- 2. PERBAIKI STRUKTUR STAT CARDS --- */}
      <div className={styles.statGrid}>
        
        <div className={`${styles.statCard} ${styles.statCardYellow}`}>
          <p className={styles.statTitle}>Prevalensi IUGR</p>
          <div className={styles.statBody}>
            <strong className={`${styles.statValue} ${styles.textYellow}`}>12.5%</strong>
            <FiTrendingUp className={`${styles.statIcon} ${styles.textYellow}`} />
          </div>
          <p className={styles.statSubtext}>dari 1247 pasien</p>
        </div>
        
        <div className={`${styles.statCard} ${styles.statCardGreen}`}>
          <p className={styles.statTitle}>AUC Model AI</p>
          <div className={styles.statBody}>
            <strong className={`${styles.statValue} ${styles.textGreen}`}>0.94</strong>
            <FaFingerprint className={`${styles.statIcon} ${styles.textGreen}`} />
          </div>
          <p className={styles.statSubtext}>Performa model saat ini</p>
        </div>
        
        <div className={`${styles.statCard} ${styles.statCardRed}`}>
          <p className={styles.statTitle}>Risiko Tinggi</p>
          <div className={styles.statBody}>
            <strong className={`${styles.statValue} ${styles.textRed}`}>18.3%</strong>
            <FiAlertTriangle className={`${styles.statIcon} ${styles.textRed}`} />
          </div>
          <p className={styles.statSubtext}>Klasifikasi AI</p>
        </div>
        
        <div className={`${styles.statCard} ${styles.statCardBlue}`}>
          <p className={styles.statTitle}>Total Pasien</p>
          <div className={styles.statBody}>
            <strong className={`${styles.statValue} ${styles.textBlue}`}>1,247</strong>
            <FiUsers className={`${styles.statIcon} ${styles.textBlue}`} />
          </div>
          <p className={styles.statSubtext}>Periode terpilih</p>
        </div>

      </div>
      {/* --- BATAS PERBAIKAN --- */}

      {/* 3. CONTENT GRID (Wilayah & Faktor) */}
      <div className={styles.contentGrid}>
        <div className={styles.card}>
          <h3 className={styles.cardTitle}><FiMapPin /> Sebaran Risiko per Wilayah</h3>
          <div className={styles.wilayahList}>
            {sebaranData.map(item => (
              <div className={styles.wilayahItem} key={item.nama}>
                <span className={`${styles.wilayahIcon} ${styles.iconWilayahYellow}`}></span>
                <div className={styles.wilayahInfo}>
                  <strong>{item.nama}</strong>
                  <p>{item.kasus} kasus dari {item.total} pasien</p>
                </div>
                <div className={styles.wilayahRisiko}>
                  <strong>{item.risiko}%</strong>
                  <p>tingkat risiko</p>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.legenda}>
            <span>&lt; 5%</span>
            <span>5-10%</span>
            <span>10-15%</span>
            <span>&gt; 20%</span>
          </div>
        </div>
        
        <div className={styles.card}>
          <h3 className={styles.cardTitle}><FiActivity /> Faktor Risiko Utama</h3>
          <div className={styles.risikoList}>
            {risikoData.map(item => (
              <div className={styles.risikoItem} key={item.nama}>
                <span dangerouslySetInnerHTML={{ __html: item.nama }} />
                <div className={styles.risikoBar}>
                  <div 
                    className={`${styles.risikoBarInner} ${item.color === 'Red' ? styles.barRed : styles.barOrange}`}
                    style={{ width: `${item.persen}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.insightBox}>
            <strong className={styles.insightTitle}>Insight AI:</strong>
            <p className={styles.insightText}>
              TFU slope dan EFW ratio merupakan prediktor terkuat IUGR dengan kontribusi gabungan &gt;80%. Focus monitoring pada kedua parameter ini untuk deteksi dini.
            </p>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM CHART */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Tren Mingguan ANC & Deteksi IUGR</h3>
        <AncDeteksiChart />
      </div>
    </div>
  );
}

export default KlinisPage;