// src/pages/LaporanPage.jsx (Smart Date Range)

import React, { useState, useEffect } from 'react';
import styles from '../css/LaporanPage.module.css';
import LaporanChart from '../components/LaporanChart';
import { FiFileText, FiHeart, FiCalendar, FiCpu } from 'react-icons/fi';
import { FaUserFriends } from 'react-icons/fa';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function LaporanPage() {
  
  const [startDate, setStartDate] = useState(() => {
      const saved = localStorage.getItem('laporan_startDate');
      return saved ? new Date(saved) : new Date(new Date().getFullYear(), 0, 1);
  });
  const [endDate, setEndDate] = useState(() => {
      const saved = localStorage.getItem('laporan_endDate');
      return saved ? new Date(saved) : new Date();
  });
  const [period, setPeriod] = useState(() => {
      return localStorage.getItem('laporan_period') || "Bulanan";
  });

  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
      localStorage.setItem('laporan_startDate', startDate.toISOString());
      localStorage.setItem('laporan_endDate', endDate.toISOString());
      localStorage.setItem('laporan_period', period);
  }, [startDate, endDate, period]);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
        // Tambahkan +1 hari karena toISOString mengurangi waktu jika zona waktu lokal
        // Atau gunakan format string manual YYYY-MM-DD
        const formatDate = (d) => d.toLocaleDateString('en-CA'); // Format YYYY-MM-DD sesuai lokal
        
        const query = new URLSearchParams({
            start_date: formatDate(startDate),
            end_date: formatDate(endDate),
            period: period
        });

        const response = await fetch(`http://127.0.0.1:8000/api/reports?${query}`);
        const result = await response.json();
        if (response.ok) setReportData(result);
    } catch (error) { console.error("Error:", error); } 
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchReports(); }, []);

  // --- LOGIKA PINTAR GANTI PERIODE ---
  const handlePeriodChange = (e) => {
    const newPeriod = e.target.value;
    setPeriod(newPeriod);
    
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    if (newPeriod === "Tahunan") {
        // Tahun Lalu (Jan 1) sampai Tahun Ini (Des 31)
        setStartDate(new Date(currentYear - 1, 0, 1));
        setEndDate(new Date(currentYear, 11, 31));
    } else if (newPeriod === "Bulanan") {
        // Awal Bulan Ini sampai Akhir Bulan Ini
        setStartDate(new Date(currentYear, currentMonth, 1));
        setEndDate(new Date(currentYear, currentMonth + 1, 0)); // Tgl 0 = Hari terakhir bulan sebelumnya
    } else {
        // Mingguan (7 Hari Terakhir)
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 7);
        setStartDate(weekAgo);
        setEndDate(today);
    }
  };

  const renderPercentage = (val) => {
     if (val > 0) return <span className={`${styles.percentage} ${styles.green}`}>+{val}% dari bulan lalu</span>;
     if (val < 0) return <span className={`${styles.percentage} ${styles.red}`}>{val}% dari bulan lalu</span>;
     return <span className={`${styles.percentage} ${styles.blue}`}>0% (Stabil)</span>;
  };

  const stats = reportData?.stats || {
      total_pasien: { value: 0, change: 0 },
      risiko_tinggi: { value: 0, change: 0 },
      kunjungan: { value: 0, change: 0 },
      analisis_ai: { value: 0, change: 0 }
  };

  const chartDataConfig = reportData?.chart ? {
      labels: reportData.chart.labels,
      datasets: [
          { label: 'Total Pasien', data: reportData.chart.datasets[0].data, backgroundColor: '#3B82F6', borderRadius: 4 },
          { label: 'Risiko Tinggi', data: reportData.chart.datasets[1].data, backgroundColor: '#EF4444', borderRadius: 4 }
      ]
  } : null;

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div><h1>Laporan & Analisis</h1><p>Analisis data dan statistik kesehatan maternal</p></div>
        <button className={styles.buttonPrimary}><FiFileText /> Buat Laporan</button>
      </header>

      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <div className={styles.statInfo}><p>Total Pasien</p><strong>{stats.total_pasien.value}</strong>{renderPercentage(stats.total_pasien.change)}</div>
          <div className={`${styles.statIcon} ${styles.iconGreen}`}><FaUserFriends /></div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}><p>Risiko Tinggi</p><strong>{stats.risiko_tinggi.value}</strong>{renderPercentage(stats.risiko_tinggi.change)}</div>
          <div className={`${styles.statIcon} ${styles.iconRed}`}><FiHeart /></div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}><p>Total Kunjungan</p><strong>{stats.kunjungan.value}</strong>{renderPercentage(stats.kunjungan.change)}</div>
          <div className={`${styles.statIcon} ${styles.iconBlue}`}><FiCalendar /></div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}><p>Analisis AI</p><strong>{stats.analisis_ai.value}</strong>{renderPercentage(stats.analisis_ai.change)}</div>
          <div className={`${styles.statIcon} ${styles.iconPurple}`}><FiCpu /></div>
        </div>
      </div>

      <div className={styles.filterCard}>
        <div className={styles.formGroup}>
          <label htmlFor="periode">Periode</label>
          <select id="periode" value={period} onChange={handlePeriodChange}>
            <option value="Mingguan">Mingguan</option>
            <option value="Bulanan">Bulanan</option>
            <option value="Tahunan">Tahunan</option>
          </select>
        </div>
        <div className={styles.formGroup}>
          <label>Dari Tanggal</label>
          <DatePicker selected={startDate} onChange={(date) => setStartDate(date)} selectsStart startDate={startDate} endDate={endDate} dateFormat="dd/MM/yyyy" className={styles.datePickerInput} />
        </div>
        <div className={styles.formGroup}>
          <label>Sampai Tanggal</label>
           <DatePicker selected={endDate} onChange={(date) => setEndDate(date)} selectsEnd startDate={startDate} endDate={endDate} minDate={startDate} dateFormat="dd/MM/yyyy" className={styles.datePickerInput} />
        </div>
        <button className={styles.mulaiButton} onClick={fetchReports} disabled={isLoading}>{isLoading ? "Loading..." : "Terapkan Filter"}</button>
      </div>
      
      <div className={styles.chartCard}>
        <h3 style={{marginBottom:'1.5rem', fontSize:'1.1rem', color:'#333'}}>Grafik Tren {period} ({startDate.toLocaleDateString()} - {endDate.toLocaleDateString()})</h3>
        {chartDataConfig ? <LaporanChart customData={chartDataConfig} /> : <p>Memuat data grafik...</p>}
      </div>
    </div>
  );
}

export default LaporanPage;