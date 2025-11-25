// src/pages/AnalisisAIPage.jsx (Jadwal Smart & Tombol Always On)

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from '../css/AnalisisAI.module.css';
import TfuChart from '../components/TfuChart';
import { 
  FiAlertTriangle, FiUpload, FiFileText, FiUser, 
  FiPhone, FiMapPin, FiCalendar, FiSend, FiClipboard, FiTrendingUp, FiCheckCircle, FiClock
} from 'react-icons/fi';
import { FaBolt, FaRegHospital } from 'react-icons/fa';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// --- DATA DUMMY (Hanya muncul jika belum ada jadwal asli) ---
const initialRiwayat = [
  { date: '15/01/2025', week: '28', status: 'normal' },
  { date: '15/04/2025', week: '30', status: 'normal' },
  { date: '15/07/2025', week: '36', status: 'normal' },
];

// --- DATA DEFAULT (Jika halaman dibuka tanpa input) ---
const DEFAULT_PASIEN = {
  nama_lengkap: "Nama Pasien (Contoh)",
  usia: "30",
  usia_kehamilan: 32,
  tfu: 29,
  efw: 1800,
  riwayat_penyakit: "Tidak ada",
  kunjungan_ke: 1
};

const DEFAULT_HASIL = {
  ai_result: "Normal (Data Contoh)",
  risk_score: 10
};

function AnalisisAIPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // State Data Utama
  const [data, setData] = useState(null);
  
  // State Riwayat
  const [riwayatList, setRiwayatList] = useState(() => {
    const saved = localStorage.getItem('localRiwayatList');
    // Jika ada data tersimpan, pakai itu. Jika tidak, pakai dummy awal.
    return saved ? JSON.parse(saved) : initialRiwayat;
  });
  
  // State Modal & Catatan
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [scheduleNote, setScheduleNote] = useState("");

  // --- 1. LOAD DATA ---
  useEffect(() => {
    if (location.state && location.state.patientData) {
      setData(location.state);
    } else {
      const savedData = localStorage.getItem('lastAnalysis');
      if (savedData) {
        setData(JSON.parse(savedData));
      } else {
        setData({
          patientData: DEFAULT_PASIEN,
          aiResult: DEFAULT_HASIL,
          chartDataFromDB: null 
        });
      }
    }
  }, [location.state]);

  // Helper Data
  const activeData = data || { patientData: DEFAULT_PASIEN, aiResult: DEFAULT_HASIL };
  const pasien = activeData.patientData;
  const hasil = activeData.aiResult;
  const chartDataFromDB = activeData.chartDataFromDB;

  // Logika Chart
  let finalChartData = { labels: ["Saat Ini"], dataPasien: [0], dataStandar: [0] };
  if (chartDataFromDB) {
      finalChartData = {
          labels: chartDataFromDB.labels,
          dataPasien: chartDataFromDB.tfu_pasien,
          dataStandar: chartDataFromDB.tfu_standar
      };
  } else {
      finalChartData = {
        labels: [`Kunjungan ${pasien.kunjungan_ke || 1}`],
        dataPasien: [parseFloat(pasien.tfu) || 0],
        dataStandar: [parseFloat(pasien.usia_kehamilan) || 0]
      };
  }

  // --- 2. LOGIKA TAMPILAN (THEME) ---
  const isWarning = hasil.ai_result.toLowerCase().includes("waspada");
  const isNormal = hasil.ai_result.toLowerCase().includes("normal") || hasil.ai_result.includes("Contoh");
  
  // Default (Bahaya)
  let theme = {
    styleCard: styles.resultRed,
    iconBg: styles.bgIconRed,
    textClass: styles.textRed,
    tagClass: styles.tagRed,
    icon: <FiAlertTriangle className={styles.resultIcon} />,
    title: "Risiko IUGR Terdeteksi",
    desc: `Analisis menunjukkan indikasi hambatan pertumbuhan. Skor risiko: ${hasil.risk_score}%.`,
    tagText: `${hasil.risk_score}% - Bahaya`,
    rekomendasiTitle: "Rujuk ke SpOG Fetomaternal",
    rekomendasiDesc: "Pasien memerlukan evaluasi lanjut dan USG Doppler segera.",
    showRujukanBtn: true // Selalu True
  };

  if (isNormal) {
    theme = {
      styleCard: styles.resultGreen,
      iconBg: styles.bgIconGreen,
      textClass: styles.textGreen,
      tagClass: styles.tagGreen,
      icon: <FiCheckCircle className={styles.resultIcon} />,
      title: "Pertumbuhan Janin Normal",
      desc: `Pertumbuhan janin sesuai dengan usia kehamilan (${pasien.usia_kehamilan} minggu).`,
      tagText: `${hasil.risk_score}% - Risiko Rendah`,
      rekomendasiTitle: "Lanjutkan Kontrol Rutin",
      rekomendasiDesc: "Lanjutkan kunjungan ANC rutin setiap 2 minggu.",
      // PERUBAHAN: Tombol tetap muncul
      showRujukanBtn: true 
    };
  } else if (isWarning) {
    theme = {
      styleCard: styles.resultOrange,
      iconBg: styles.bgIconOrange,
      textClass: styles.textOrange,
      tagClass: styles.tagOrange,
      icon: <FiAlertTriangle className={styles.resultIcon} />,
      title: "Perlu Perhatian Khusus",
      desc: `Terdeteksi sedikit penyimpangan pertumbuhan. Skor risiko: ${hasil.risk_score}%.`,
      tagText: `${hasil.risk_score}% - Waspada`,
      rekomendasiTitle: "Evaluasi Ulang 2 Minggu",
      rekomendasiDesc: "Perbaiki asupan nutrisi ibu dan pantau gerakan janin.",
      showRujukanBtn: true
    };
  }

  // --- 3. FUNGSI SIMPAN JADWAL (LOGIKA BARU) ---
  const handleSaveSchedule = async () => {
    const formattedDate = selectedDate.toLocaleDateString('en-GB');
    const dbDate = selectedDate.toISOString().split('T')[0]; 
    const noteToSend = scheduleNote || "Kontrol Rutin";

    try {
        const response = await fetch('http://127.0.0.1:8000/api/schedule', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nama_lengkap: pasien.nama_lengkap,
                tanggal: dbDate,
                keterangan: noteToSend
            }),
        });

        if (response.ok) {
            const newSchedule = {
                date: formattedDate,
                week: "?", 
                status: noteToSend, 
                isSchedule: true 
            };

            // --- LOGIKA MENGHILANGKAN DUMMY DATA ---
            // Cek apakah list saat ini adalah data dummy awal?
            // (Kita cek apakah item pertama tanggalnya sama dengan dummy dan jumlahnya 3)
            const isDummyData = riwayatList.length === 3 && riwayatList[0].date === '15/01/2025' && riwayatList[0].status === 'normal';

            let updatedList;
            if (isDummyData) {
                // Jika masih dummy, HAPUS SEMUA, ganti dengan jadwal baru saja
                updatedList = [newSchedule];
            } else {
                // Jika sudah ada data asli, tambahkan ke atas
                updatedList = [newSchedule, ...riwayatList];
            }
            // ---------------------------------------

            setRiwayatList(updatedList);
            localStorage.setItem('localRiwayatList', JSON.stringify(updatedList));
            
            alert(`Jadwal berhasil disimpan!`);
            setShowModal(false);
            setScheduleNote(""); 
        } else {
            alert("Gagal menyimpan. Pastikan nama pasien sesuai data input.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Kesalahan koneksi.");
    }
  };

  return (
    <div className={styles.pageContainer}>
      {/* HEADER */}
      <header className={styles.pageHeader}>
        <div className={styles.headerTitle}>
          <h1>Analisis AI</h1>
          <p>Hasil analisis untuk pasien: <strong>{pasien.nama_lengkap}</strong></p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.buttonSecondary}><FiUpload /> Export PDF</button>
          <button className={styles.buttonPrimary}><FiFileText /> Buat Laporan</button>
        </div>
      </header>

      {/* CARD HASIL */}
      <div className={`${styles.resultCard} ${theme.styleCard}`}>
        <div className={`${styles.resultIconWrapper} ${theme.iconBg}`}>{theme.icon}</div>
        <div className={`${styles.resultText} ${theme.textClass}`}>
          <h3>{theme.title}</h3>
          <p>{theme.desc}</p>
        </div>
        <div className={styles.riskLevel}>
          <span className={styles.riskLabel}>Level Resiko:</span>
          <span className={`${styles.resultTag} ${theme.tagClass}`}>{theme.tagText}</span>
        </div>
      </div>

      {/* CARD CHART */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}>Grafik Pertumbuhan TFU vs Kurva Standar KIA</h3>
        <TfuChart labels={finalChartData.labels} dataPasien={finalChartData.dataPasien} dataStandar={finalChartData.dataStandar} />
      </div>

      {/* CARD REKOMENDASI */}
      <div className={`${styles.card} ${styles.rekomendasiCard}`}>
        <h3 className={styles.cardTitle}>Rekomendasi Tindakan</h3>
        <div className={styles.rekomendasiBody}>
          <p className={styles.rekomendasiTitle}>{theme.rekomendasiTitle}</p>
          <span className={styles.riskTagBordered} style={isNormal ? {color:'#10B981', borderColor:'#10B981'} : (isWarning ? {color:'#F59E0B', borderColor:'#F59E0B'} : {color:'#EF4444', borderColor:'#EF4444'})}>
             {isNormal ? "Normal" : (isWarning ? "Waspada" : "Bahaya")}
          </span>
          <p className={styles.rekomendasiSubtitle} style={{marginTop: '1rem'}}>{theme.rekomendasiDesc}</p>
        </div>
      </div>

      {/* CARD RINGKASAN */}
      <div className={`${styles.card} ${styles.ringkasanCard}`}>
        <h3 className={`${styles.cardTitle} ${styles.ringkasanMainTitle}`}><FiClipboard /> Ringkasan Data Input</h3>
        
        {/* KOLOM KIRI */}
        <div className={styles.dataSection}>
          <strong className={styles.dataSectionSubtitle}>Data Pasien</strong>
          <div className={styles.dataRowIcon}>
            <span className={`${styles.dataIcon} ${styles.iconGreen}`}><FiUser /></span>
            <div><strong>{pasien.nama_lengkap}</strong><span>{pasien.usia} tahun</span></div>
          </div>
          <div className={styles.dataRowIcon}>
            <span className={`${styles.dataIcon} ${styles.iconBlue}`}><FiCalendar /></span>
            <div><strong>Usia Kehamilan</strong><span>{pasien.usia_kehamilan} Minggu</span></div>
          </div>
          <div className={styles.dataRowIcon}>
            <span className={`${styles.dataIcon} ${styles.iconRed}`}><FiTrendingUp /></span>
            <div><strong>TFU / EFW</strong><span>{pasien.tfu} cm / {pasien.efw} g</span></div>
          </div>
        </div>
        
        {/* KOLOM KANAN */}
        <div className={styles.dataSection}>
          <strong className={styles.dataSectionSubtitle}>Pengirim</strong>
           <div className={styles.dataRowIcon}>
            <span className={`${styles.dataIcon} ${styles.iconGreen}`}><FiUser /></span>
            <div><strong>Dr. Rima</strong><span>Dokter Kesehatan Ibu & Anak</span></div>
          </div>
          <div className={styles.dataRowIcon}>
            <span className={`${styles.dataIcon} ${styles.iconBlue}`}><FiPhone /></span>
            <div><strong>+62 812-3456-7890</strong></div>
          </div>
          <div className={styles.dataRowIcon}>
            <span className={`${styles.dataIcon} ${styles.iconRed}`}><FaRegHospital /></span>
            <div><strong>Puskesmas Beji</strong></div>
          </div>
          
          {/* TOMBOL SELALU MUNCUL (SESUAI PERMINTAAN) */}
          <button className={`${styles.buttonPrimary} ${styles.kirimButton}`}><FiSend /> Kirim Ke SpOG</button>
        </div>
      </div>

      {/* CARD RIWAYAT & JADWAL */}
      <div className={styles.card}>
        <h3 className={styles.cardTitle}><FiClipboard /> Riwayat Kunjungan & Jadwal</h3>
        <div className={styles.riwayatSubGroup}>
          <strong>Timeline</strong>
          <div className={styles.riwayatList}>
            {/* Render List Riwayat (Akan bersih dari dummy jika sudah ada jadwal) */}
            {riwayatList.map((item, index) => (
              <div 
                className={styles.riwayatItem} 
                key={index}
                style={item.isSchedule ? {backgroundColor: '#F0FDF4', borderColor: '#86EFAC'} : {}}
              >
                <div className={styles.riwayatIcon}>{item.isSchedule ? <FiClock style={{color: '#10B981'}} /> : <FiCalendar />}</div>
                <div className={styles.riwayatInfo}>
                  <strong>
                    {item.isSchedule ? "Jadwal Kontrol YAD" : `${item.date} (Minggu ${item.week})`}
                  </strong>
                  <span>
                    {item.isSchedule ? `Dijadwalkan: ${item.date}` : `Status: ${item.status}`}
                  </span>
                  {item.isSchedule && <p style={{fontSize:'0.8rem', color:'#059669', marginTop:'0.2rem'}}>Catatan: {item.status}</p>}
                </div>
              </div>
            ))}
             {/* Data Hari Ini (Selalu Muncul di Bawah) */}
             <div className={styles.riwayatItem} style={{backgroundColor: '#F0F9FF', borderColor: '#BAE6FD'}}>
                <div className={styles.riwayatIcon} style={{color: '#0284C7'}}><FiCheckCircle /></div>
                <div className={styles.riwayatInfo}>
                  <strong>Hari Ini (Minggu {pasien.usia_kehamilan})</strong>
                  <span>Hasil AI: {hasil.ai_result}</span>
                </div>
              </div>
          </div>
        </div>
      </div>
      
      {/* FOOTER */}
      <footer className={styles.pageFooter}>
        {/* Tombol selalu muncul */}
        <button className={styles.footerButtonSecondary}><FiSend /> Kirim Ke SpOG</button>
        <button className={styles.footerButtonPrimary} onClick={() => setShowModal(true)}><FiCalendar /> Jadwalkan Kontrol</button>
      </footer>

      {/* MODAL POPUP */}
      {showModal && (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <span className={styles.modalTitle}>Pilih Tanggal Kontrol</span>
                <span className={styles.modalSubtitle}>Untuk pasien: {pasien.nama_lengkap}</span>
                
                <div className={styles.datePickerWrapper}>
                    <label>Tanggal</label>
                    <DatePicker 
                        selected={selectedDate} 
                        onChange={(date) => setSelectedDate(date)} 
                        className={styles.datePickerInput}
                        dateFormat="dd/MM/yyyy"
                        minDate={new Date()} 
                    />
                </div>
                <div className={styles.datePickerWrapper}>
                    <label>Catatan (Noted)</label>
                    <textarea 
                        className={styles.datePickerInput} 
                        rows="3"
                        placeholder="Contoh: Bawa hasil lab, Puasa, dll..."
                        value={scheduleNote}
                        onChange={(e) => setScheduleNote(e.target.value)}
                    ></textarea>
                </div>
                <div className={styles.modalActions}>
                    <button className={styles.btnCancel} onClick={() => setShowModal(false)}>Batal</button>
                    <button className={styles.btnSave} onClick={handleSaveSchedule}>Simpan Jadwal</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

export default AnalisisAIPage;