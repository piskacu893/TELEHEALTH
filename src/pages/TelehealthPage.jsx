// src/pages/TelehealthPage.jsx (Updated)

import React, { useState, useEffect } from 'react';
import styles from '../css/TelehealthPage.module.css';
import { 
  FiVideo, FiPhone, FiCalendar, FiAlertTriangle, 
  FiLink, FiSend, FiUser, FiMessageSquare, FiSearch 
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

function TelehealthPage() {
  const navigate = useNavigate();
  
  // State
  const [doctors, setDoctors] = useState([]);
  const [urgentPatient, setUrgentPatient] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [consultationHistory, setConsultationHistory] = useState([]);

  // 1. Fetch Data
  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/doctors/spog')
      .then(res => res.json())
      .then(data => {
        setDoctors(data);
        if (data.length > 0) setSelectedDoctor(data[0]);
      })
      .catch(err => console.error(err));

    fetch('http://127.0.0.1:8000/api/patient/latest-urgent')
      .then(res => res.json())
      .then(data => { if (data) setUrgentPatient(data); })
      .catch(err => console.error(err));

  }, []);

  // 2. Fetch History (Jadwal dari DB)
  useEffect(() => {
    if (urgentPatient) {
        fetch(`http://127.0.0.1:8000/api/consultations/${urgentPatient.id}`)
            .then(res => res.json())
            .then(data => setConsultationHistory(data))
            .catch(err => console.error(err));
    } else {
        setConsultationHistory([]);
    }
  }, [urgentPatient]); // Filter by Patient

  const handleLogout = () => { navigate('/login'); };

  const activePatient = urgentPatient || {
      name: "Belum Ada Pasien Urgent",
      usia: "-", minggu: "-", tfu: "-", efw: "-",
      komorbid: "-", risiko: "-", diagnosa: "-",
      rs: "-", status: "Normal"
  };

  const today = new Date().toLocaleDateString('id-ID', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className={styles.pageContainer}>
      {/* HEADER */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1>Telehealth & Rujukan</h1>
          <p>Konsultasi dengan SpOG via sistem rujukan terintegrasi</p>
        </div>
        <div className={styles.headerRight}>
          <span>Hari ini</span>
          <strong>{today}</strong>
        </div>
      </header>

      {/* 1. PILIH DOKTER (Ganti Ikon & Hover Hijau) */}
      <div className={styles.card}>
        <h3 className={styles.cardTitleWithIcon}>
           <FiSearch /> Pilih Dokter SpOG
        </h3>
        <div className={styles.doctorList}>
          {doctors.length > 0 ? doctors.map((doc) => (
            <div 
              key={doc.id} 
              className={`${styles.doctorItem} ${selectedDoctor?.id === doc.id ? styles.activeDoc : ''}`}
              onClick={() => setSelectedDoctor(doc)}
            >
              {/* Ganti inisial dengan Ikon User */}
              <div className={styles.doctorAvatar}>
                <FiUser /> 
              </div>
              <div className={styles.doctorInfo}>
                <strong>{doc.name}</strong>
                <span>{doc.hospital}</span>
              </div>
              <span className={styles.statusOnline}>Online</span>
            </div>
          )) : (
             <p style={{color:'#888', fontStyle:'italic'}}>Memuat dokter...</p>
          )}
        </div>
      </div>

      {/* 2. AKSI CEPAT (LEBIH BAGUS - GRID) */}
      <div className={styles.sectionNoCard}>
        <h3 className={styles.sectionTitle}>Aksi Cepat</h3>
        <div className={styles.aksiGrid}>
          <button className={styles.aksiBtnModern}>
             <div className={`${styles.aksiIconBox} ${styles.greenIcon}`}><FiVideo /></div>
             <span className={styles.aksiLabel}>Video Call</span>
          </button>
          <button className={styles.aksiBtnModern}>
             <div className={`${styles.aksiIconBox} ${styles.blueIcon}`}><FiPhone /></div>
             <span className={styles.aksiLabel}>Voice Call</span>
          </button>
          <button className={styles.aksiBtnModern}>
             <div className={`${styles.aksiIconBox} ${styles.purpleIcon}`}><FiCalendar /></div>
             <span className={styles.aksiLabel}>Buat Jadwal</span>
          </button>
        </div>
      </div>

      {/* 3. KASUS RUJUKAN (Judul Tebal) */}
      <div className={styles.card}>
        <div className={styles.rujukanHeader}>
            <span>Kasus Rujukan - {activePatient.name}</span>
        </div>
        
        <div className={styles.rujukanGrid}>
            <div><span className={styles.label}>Usia:</span><strong>{activePatient.usia} tahun</strong></div>
            <div><span className={styles.label}>Usia Hamil:</span><strong>{activePatient.minggu} minggu</strong></div>
            <div><span className={styles.label}>Risiko</span><strong className={styles.tagRed}>Tinggi</strong></div>
            <div><span className={styles.label}>EFW z-score</span><strong>{activePatient.efw}</strong></div>
        </div>

        <div className={styles.alertBoxRed}>
            <div className={styles.alertHeader}>
                <FiAlertTriangle /> Kasus Rujukan - {activePatient.name} {/* JUDUL TEBAL */}
            </div>
            <p>Faktor risiko utama: EFW di bawah P10, pertumbuhan TFU lambat, komorbid {activePatient.komorbid}</p>
        </div>
      </div>

      {/* 4. KONSULTASI REAL-TIME (System Kanan) */}
      <div className={styles.card}>
        <div className={styles.chatHeader}>
            <div className={styles.chatTitleGroup}>
                <FiMessageSquare /> Konsultasi Real-time
            </div>
            <div className={styles.chatDoctorStatus}>
                <span className={styles.dotGreen}></span>
                {selectedDoctor ? selectedDoctor.name : "Pilih Dokter"}
            </div>
        </div>

        <div className={styles.chatBody}>
            {/* Chat Kanan (Sender/Puskesmas) - System Auto */}
            <div className={styles.chatBubbleRight}>
                <p>
                    Halo Dok, saya mengirimkan data rujukan untuk pasien <strong>{activePatient.name}</strong>. 
                    Mohon dianalisis karena terindikasi IUGR.
                </p>
                <span className={styles.time}>System Auto • Sekarang</span>
            </div>

            {/* Chat Kiri (Balasan Dokter - Simulasi) */}
             <div className={styles.chatBubbleLeft}>
                <p>Baik, data sudah saya terima. Sedang saya pelajari.</p>
                <span className={`${styles.time} ${styles.timeReceiver}`}>
                    {selectedDoctor ? selectedDoctor.name.split(',')[0] : "Dokter"} • Baru saja
                </span>
            </div>
        </div>

        <div className={styles.chatInputWrapper}>
            <input type="text" placeholder="Ketik Pesan Konsultasi" className={styles.chatInput} />
            <div className={styles.chatActions}>
                <FiLink className={styles.iconAction} />
                <FiSend className={styles.iconSend} />
            </div>
        </div>
      </div>

      {/* 5. RIWAYAT KONSULTASI (Filter Sesuai Pasien) */}
      <div className={styles.sectionNoCard}>
        <h3 className={styles.sectionTitle} style={{marginTop:'1.5rem'}}>Riwayat Konsultasi</h3>
        
        {consultationHistory.length > 0 ? (
            <div className={styles.riwayatList}>
                {consultationHistory.map((item, index) => (
                    <div className={styles.riwayatItem} key={index}>
                        {/* Avatar menyesuaikan */}
                        <div className={`${styles.riwayatAvatar} ${styles.active}`}>DR</div>
                        <div className={styles.riwayatContent}>
                            <strong>{activePatient.name}</strong>
                            {/* Menampilkan info jadwal/konsultasi */}
                            <span>Bersama: {selectedDoctor ? selectedDoctor.name : "SpOG"}</span>
                            <p>{item.text}</p>
                        </div>
                        <span className={styles.tagSelesai}>Selesai</span>
                    </div>
                ))}
            </div>
        ) : (
            // TAMPILAN JIKA KOSONG
             <div className={styles.emptyState}>
                <p>Belum ada riwayat konsultasi untuk pasien ini dengan dokter {selectedDoctor?.name}.</p>
            </div>
        )}
      </div>

    </div>
  );
}

export default TelehealthPage;