// src/pages/DetailPasienPage.jsx (Desain ASLI + Data Dinamis)

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from '../css/DetailPasienPage.module.css'; // Pastikan CSS Anda bernama ini
import JaninGrowthChart from '../components/JaninGrowthChart'; // Pastikan path komponen benar
import { 
  FiFileText, FiPrinter, FiCheckCircle, 
  FiZap, FiVideo, FiPhone, FiCalendar, FiClock,
  FiAlertTriangle, FiArrowLeft
} from 'react-icons/fi';
import { FaBolt } from 'react-icons/fa';

// Data Dummy Riwayat (Tetap statis untuk UI)
const riwayatData = [
  { date: '15/01/2025', week: '28', status: 'normal' },
  { date: '15/04/2025', week: '30', status: 'normal' },
  { date: '15/07/2025', week: '36', status: 'normal' },
];

function DetailPasienPage() {
  const { pasienId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Data dari Backend
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/patient-detail/${pasienId}`);
        if (response.ok) {
          const data = await response.json();
          setPatient(data);
        } else {
          console.error("Data tidak ditemukan");
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [pasienId]);

  if (loading) return <div style={{padding:'2rem', textAlign:'center'}}>Memuat data...</div>;
  if (!patient) return <div style={{padding:'2rem', textAlign:'center'}}>Data Pasien Tidak Ditemukan.</div>;

  // 2. Logika Status & Warna (Agar dinamis)
  const isDanger = patient.color_display === 'red';
  const isWarning = patient.color_display === 'orange';
  const isNormal = patient.color_display === 'green';

  // Tentukan class CSS berdasarkan status
  // (Menggunakan class .bahaya / .waspada / default di CSS Anda)
  let statusClass = "";
  let StatusIcon = FiCheckCircle;
  let statusLabel = "Normal";
  let recomendationText = "Lanjutkan kontrol rutin sesuai jadwal.";

  if (isDanger) {
    statusClass = styles.bahaya; // Class dari CSS Anda
    StatusIcon = FiAlertTriangle;
    statusLabel = "Bahaya";
    recomendationText = "Rujuk kunjungan ANC rutin setiap 2 minggu";
  } else if (isWarning) {
    statusClass = styles.waspada; // Class dari CSS Anda
    StatusIcon = FiAlertTriangle;
    statusLabel = "Waspada";
    recomendationText = "Perlu observasi lebih lanjut dan perbaikan nutrisi.";
  }

  return (
    <div className={styles.pageContainer}>
      
      {/* Tombol Kembali (Agar UX bagus) */}
      <button 
        onClick={() => navigate(-1)} 
        style={{
            display:'flex', alignItems:'center', gap:'0.5rem', 
            border:'none', background:'none', cursor:'pointer', 
            marginBottom:'1rem', color:'#6B7280', fontSize:'1rem', fontWeight:'600'
        }}
      >
        <FiArrowLeft /> Kembali
      </button>

      {/* 1. HEADER */}
      <header className={styles.pageHeader}>
        <div className={styles.headerInfo}>
          {/* DATA DINAMIS: Nama */}
          <h1>{patient.nama_lengkap}</h1>
          {/* DATA DINAMIS: No Telepon sebagai ID Pasien sementara */}
          <p>No. Pasien: {patient.no_telepon || "-"}</p>
          {/* DATA DINAMIS: Usia Kehamilan */}
          <p>Usia Kehamilan: {patient.usia_kehamilan_minggu} minggu</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.buttonPrimary}>
            <FiFileText /> Buat Laporan
          </button>
          <button className={styles.iconButton}>
            <FiPrinter />
          </button>
        </div>
      </header>

      {/* 2. GRID KONTEN 2x2 */}
      <div className={styles.mainGrid}>
        
        {/* --- CARD PENILAIAN RISIKO (DINAMIS) --- */}
        <div className={`${styles.card} ${styles.penilaianCard} ${statusClass}`}>
          <div className={styles.penilaianHeader}>
            <StatusIcon className={styles.penilaianIcon} /> 
            <strong>Penilaian Risiko IUGR</strong>
          </div>
          <div className={styles.penilaianIconWrapper}>
            <StatusIcon /> 
          </div>
          <div className={styles.penilaianStatus}>
            {/* DATA DINAMIS: Status Teks */}
            <span className={styles.statusRisiko}>{patient.status_display}</span>
            <span className={styles.statusNormal}>{statusLabel}</span>
          </div>
          <div className={styles.penilaianRekomendasi}>
            <strong>Rekomendasi:</strong>
            <p>{recomendationText}</p>
          </div>
        </div>

        {/* Trajektori Pertumbuhan Janin */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Trajektori Pertumbuhan Janin</h3>
          <JaninGrowthChart />
        </div>
      </div>

      {/* --- CARD BIOMETRI JANIN (DINAMIS) --- */}
      <div className={`${styles.card} ${styles.biometriContainer}`}>
        <h3 className={`${styles.cardTitle} ${styles.biometriMainTitle}`}>
          <FiZap /> Biometri Janin
        </h3>
        <div className={styles.biometriGrid}>
          
          {/* ITEM 1: AC (Lingkar Perut) */}
          <div className={`${styles.biometriItem} ${statusClass}`}>
            <div className={styles.biometriItemHeader}>
              <div className={styles.biometriItemIcon}></div>
              <span className={styles.biometriItemTitle}>AC</span>
              <span className={styles.biometriItemTag}>{statusLabel}</span> 
            </div>
            {/* DATA DINAMIS: AC */}
            <strong className={styles.biometriItemValue}>
                {patient.ac_mm} <span className={styles.unit}>mm</span>
            </strong>
            {/* Logika Dummy untuk subtext (bisa diganti real jika ada data lama) */}
            <p className={styles.biometriItemSubtext}>Data saat ini</p>
            <p className={styles.biometriItemNormal}>Normal: 275 - 305 mm</p>
          </div>
          
          {/* ITEM 2: HC (Lingkar Kepala) */}
          <div className={`${styles.biometriItem} ${statusClass}`}>
            <div className={styles.biometriItemHeader}>
              <div className={styles.biometriItemIcon}></div>
              <span className={styles.biometriItemTitle}>HC</span>
              <span className={styles.biometriItemTag}>{statusLabel}</span>
            </div>
            {/* DATA DINAMIS: HC */}
            <strong className={styles.biometriItemValue}>
                {patient.hc_mm} <span className={styles.unit}>mm</span>
            </strong>
            <p className={styles.biometriItemSubtext}>Data saat ini</p>
            <p className={styles.biometriItemNormal}>Normal: 290 - 320 mm</p>
          </div>
        </div>
      </div>

      {/* 4. CARD PENILAIAN RISIKO & TINDAKAN (DINAMIS) */}
      <div className={styles.card}>
        <h3 className={`${styles.cardTitle} ${styles.risikoTindakanTitle}`}>
          <FiCheckCircle /> Penilaian Risiko & Tindakan
        </h3>
        <ul className={styles.risikoTindakanList}>
          
          {/* ITEM: Riwayat Penyakit (Komorbid) */}
          {patient.riwayat_komorbid && patient.riwayat_komorbid !== "-" ? (
              <li className={`${styles.risikoItem} ${styles.red}`}>
                <span className={`${styles.risikoDot} ${styles.dotRed}`}></span>
                Riwayat Komorbid: {patient.riwayat_komorbid}
                <span className={`${styles.risikoTag} ${styles.tagRed}`}>Ada</span>
              </li>
          ) : (
              <li className={styles.risikoItem}>
                <span className={`${styles.risikoDot} ${styles.dotGreen}`}></span>
                Riwayat Penyakit
                <span className={styles.risikoTag}>Tidak Ada</span>
              </li>
          )}
          
          {/* ITEM: Usia Maternal */}
          {patient.usia > 35 ? (
              <li className={`${styles.risikoItem} ${styles.red}`}>
                <span className={`${styles.risikoDot} ${styles.dotRed}`}></span>
                Usia Maternal Lanjut ({patient.usia} th)
                <span className={`${styles.risikoTag} ${styles.tagRed}`}>Peringatan</span>
              </li>
          ) : (
              <li className={styles.risikoItem}>
                <span className={`${styles.risikoDot} ${styles.dotGreen}`}></span>
                Usia Maternal ({patient.usia} th)
                <span className={styles.risikoTag}>Aman</span>
              </li>
          )}

          {/* ITEM: Keluhan */}
          {patient.keluhan && patient.keluhan !== "-" && (
              <li className={`${styles.risikoItem} ${styles.yellow}`}>
                <span className={`${styles.risikoDot} ${styles.dotYellow}`}></span>
                Keluhan: {patient.keluhan}
                <span className={`${styles.risikoTag} ${styles.tagOrange}`}>Info</span>
              </li>
          )}

        </ul>
      </div>
     
      {/* 5. CARD AKSI CEPAT (Aman) */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Aksi Cepat</h3>
        <div className={styles.aksiCepatButtons}>
          <button className={`${styles.aksiButton} ${styles.aksiGreen}`}>
            <FiVideo /> Video Call
          </button>
          <button className={`${styles.aksiButton} ${styles.aksiBlue}`}>
            <FiPhone /> Voice Call
          </button>
          <button className={`${styles.aksiButton} ${styles.aksiButtonJadwal} ${styles.aksiPurple}`}>
            <FiCalendar /> Jadwalkan Konsultasi
          </button>
        </div>
      </div>
   
      {/* 6. CARD TIMELINE KUNJUNGAN (Aman) */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}><FiClock /> Timeline Kunjungan</h3>
        <div className={styles.riwayatSubGroup}>
          <strong>Riwayat Kunjungan & Jadwal</strong>
          <div className={styles.riwayatList}>
            {/* List Riwayat Dummy */}
            {riwayatData.map((item, index) => (
              <div className={styles.riwayatItem} key={index}>
                <div className={styles.riwayatIcon}><FiCalendar /></div>
                <div className={styles.riwayatInfo}>
                  <strong>{item.date} (Minggu {item.week})</strong>
                  <span>TFU normal, kondisi baik</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Tampilkan Alert Rujukan JIKA BAHAYA */}
        {isDanger && (
            <div className={styles.riwayatSubGroup}>
              <strong>Rujukan Kunjungan & Jadwal</strong>
              <div className={styles.riwayatList}>
                <div className={`${styles.riwayatItem} ${styles.riwayatItemRujukan}`}>
                  <div className={styles.riwayatIcon}><FaBolt /></div>
                  <div className={styles.riwayatInfo}>
                    <strong>Rujukan ke SpOG</strong>
                    <span>Segera - dalam 1-2 hari</span>
                  </div>
                </div>
              </div>
            </div>
        )}
      </div>
    </div>
  );
}
   
export default DetailPasienPage;