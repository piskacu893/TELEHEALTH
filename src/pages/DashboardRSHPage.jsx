// src/pages/DashboardRSHPage.jsx (Final Fix)

import React, { useState, useEffect } from 'react';
import styles from '../css/DashboardRSHPage.module.css';
import { 
  FiLogOut, FiAlertTriangle, FiCheckCircle, FiBarChart, 
  FiUsers, FiVideo, FiPhone, FiCalendar, FiLink, FiSend,
  FiXCircle, FiActivity, FiImage, FiInbox 
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

function DashboardRSHPage() {
  const navigate = useNavigate();
  
  // State
  const [stats, setStats] = useState({ urgent: 0, warning: 0, normal: 0, total_hari_ini: 0 });
  const [rujukanList, setRujukanList] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // 1. Fetch Data Real-time
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Stats
        const resStats = await fetch('http://127.0.0.1:8000/api/rs/stats');
        const dataStats = await resStats.json();
        setStats(dataStats);

        // List Pasien Urgent/Warning
        const resPatients = await fetch('http://127.0.0.1:8000/api/rs/urgent-patients');
        const dataPatients = await resPatients.json();
        setRujukanList(dataPatients);
        
        // Pilih pasien pertama default
        if (dataPatients.length > 0) setSelectedPatient(dataPatients[0]);
        
      } catch (error) {
        console.error("Gagal fetch data:", error);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Ambil Nama Dokter yang Login
  const user = JSON.parse(localStorage.getItem('user'));
  const doctorName = user ? user.nama : "Dr. SpOG";

  // Helpers Style
  const getRujukanItemClass = (status) => {
    if (status === 'Urgent') return styles.itemRed;
    if (status === 'Warning') return styles.itemOrange;
    return styles.itemGreen;
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'Urgent') return styles.statusUrgent;
    if (status === 'Warning') return styles.statusWarning;
    return styles.statusNormal;
  };

  const getAlertClass = (status) => {
    if (status === 'Urgent') return styles.alertRed;
    if (status === 'Warning') return styles.alertOrange;
    return styles.alertGreen;
  };

  // Fallback Data
  const activePatient = selectedPatient || {
      name: "Belum Ada Pasien",
      usia: "-", minggu: "-", tfu: "-", efw: "-",
      komorbid: "-", risiko: "-", diagnosa: "-",
      rs: "-", status: "Normal", tgl: "-"
  };

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <h1>VITA-Scan SpOG</h1>
          <p>Dashboard Rumah Sakit Rujukan</p>
        </div>
        <div className={styles.userInfo}>
          <span className={styles.onlineStatus}>Online</span>
          <strong>{doctorName}</strong>
          <button onClick={handleLogout} className={styles.logoutButton}>
            <FiLogOut />
          </button>
        </div>
      </header>

      <main className={styles.mainContent}>
        
        {/* 1. STAT CARDS (REAL DATA) */}
        <div className={styles.statGrid}>
          <div className={`${styles.statCard} ${styles.statRed}`}>
            <div className={styles.statInfo}><span>Urgent</span><strong>{stats.urgent}</strong></div>
            <FiXCircle className={styles.statIcon} />
          </div>
          <div className={`${styles.statCard} ${styles.statOrange}`}>
             <div className={styles.statInfo}><span>Peringatan</span><strong>{stats.warning}</strong></div>
            <FiAlertTriangle className={styles.statIcon} />
          </div>
          <div className={`${styles.statCard} ${styles.statGreen}`}>
             <div className={styles.statInfo}><span>Normal</span><strong>{stats.normal}</strong></div>
            <FiCheckCircle className={styles.statIcon} />
          </div>
          <div className={`${styles.statCard} ${styles.statBlue}`}>
             <div className={styles.statInfo}><span>Total Hari ini</span><strong>{stats.total_hari_ini}</strong></div>
            <FiActivity className={styles.statIcon} />
          </div>
        </div>

        <div className={styles.contentGrid}>
          
          {/* 2. KOLOM KIRI (DAFTAR PASIEN) */}
          <div className={styles.leftColumn}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Kasus Rujukan</h3>
              <p className={styles.cardSubtitle}>Daftar Rujukan dari Puskesmas</p>
              
              <div className={styles.rujukanList}>
                {rujukanList.length > 0 ? (
                    rujukanList.map((patient) => (
                    <div 
                        key={patient.id}
                        className={`
                        ${styles.rujukanItem} 
                        ${getRujukanItemClass(patient.status)}
                        ${selectedPatient?.id === patient.id ? styles.rujukanItemActive : ''}
                        `}
                        onClick={() => setSelectedPatient(patient)}
                    >
                        <div className={styles.rujukanInfo}>
                        <strong>{patient.name} <span>(Mg {patient.minggu})</span></strong>
                        {/* NAMA PUSKESMAS ASLI DARI DB */}
                        <p>{patient.rs}</p> 
                        <span>{patient.tgl}</span>
                        </div>
                        <div className={styles.statusWrapper}>
                        <span className={`${styles.rujukanStatus} ${getStatusBadgeClass(patient.status)}`}>
                            {patient.status} 
                        </span>
                        </div>
                    </div>
                    ))
                ) : (
                    <p style={{padding:'1rem', color:'#888', fontStyle:'italic'}}>Belum ada pasien rujukan.</p>
                )}
              </div>
            </div>
          </div>

          {/* 3. KOLOM KANAN (DETAIL) */}
          <div className={styles.rightColumn}>
            
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>Detail Kasus</h3>
                <button className={styles.buttonOutline}>Hubungi Puskesmas</button>
              </div>
              
              {/* NAMA PUSKESMAS DI SINI */}
              <strong>{activePatient.name} <span className={styles.detailSubtitle}>Rujukan dari {activePatient.rs}</span></strong>
              
              <div className={styles.detailGrid}>
                <div className={styles.dataItem}><span className={styles.dataLabel}>Usia:</span><strong className={styles.dataValue}>{activePatient.usia} tahun</strong></div>
                <div className={styles.dataItem}><span className={styles.dataLabel}>Usia Hamil:</span><strong className={styles.dataValue}>{activePatient.minggu} minggu</strong></div>
                <div className={styles.dataItem}><span className={styles.dataLabel}>TFU</span><strong className={styles.dataValue}>{activePatient.tfu}</strong></div>
                <div className={styles.dataItem}><span className={styles.dataLabel}>EFW Centile</span><strong className={styles.dataValue}>{activePatient.efw_z || "-"}</strong></div>
              </div>

              <div className={`${styles.detailAlert} ${getAlertClass(activePatient.status)}`}>
                <FiAlertTriangle />
                <div className={styles.alertContent}>
                  <strong>{activePatient.risiko} - {activePatient.diagnosa}</strong>
                  <p>Komorbid: {activePatient.komorbid}</p>
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Tindakan Medis</h3>
              <div className={styles.tindakanGrid}>
                <button className={`${styles.tindakanButton} ${styles.tindakanGreen}`}><FiCheckCircle /> Follow Up</button>
                <button className={`${styles.tindakanButton} ${styles.tindakanRed}`}><FiAlertTriangle /> Tindakan</button>
                <button className={`${styles.tindakanButton} ${styles.tindakanBlue}`}><FiVideo /> Video Call</button>
                <button className={`${styles.tindakanButton} ${styles.tindakanPurple}`}><FiPhone /> Phone</button>
              </div>
            </div>

            {/* KONSULTASI REAL-TIME (NAMA PUSKESMAS DI KANAN) */}
            <div className={styles.card}>
              <div className={styles.chatHeader}>
                <h3 className={styles.cardTitle}>Konsultasi Real-time</h3>
                <span className={styles.chatHeaderStatus}>
                  <span className={styles.onlineDot}></span>
                  {/* Nama Puskesmas Pengirim Pasien Terpilih */}
                  {activePatient.rs}
                </span>
              </div>
              
              <div className={styles.chatBox}>
                 <div className={styles.bubbleReceiver}>
                    Halo Dok, mohon cek pasien {activePatient.name} dari {activePatient.rs}.
                    <span className={styles.chatTime}>{activePatient.tgl}</span>
                 </div>
              </div>
              
              <div className={styles.chatInputArea}>
                <button className={styles.chatButton}><FiImage /></button>
                <input type="text" placeholder="Ketik Pesan..." />
                <button className={styles.chatButtonSend}><FiSend /></button>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default DashboardRSHPage;