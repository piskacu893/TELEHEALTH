// src/pages/DataPasienPage.jsx (Real DB + Pagination)

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from '../css/DataPasienPage.module.css';
import { 
  FiPlus, FiSearch, FiCheckCircle, FiAlertCircle, FiAlertTriangle, 
  FiEye, FiChevronLeft, FiChevronRight 
} from 'react-icons/fi';
import { FaUserFriends } from 'react-icons/fa';

function DataPasienPage() {
  const navigate = useNavigate();

  // State Data & UI
  const [activeFilter, setActiveFilter] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({ total: 0, normal: 0, warning: 0, bahaya: 0 });
  
  // State Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const ITEMS_PER_PAGE = 7; // Sesuai permintaan

  // --- 1. FETCH DATA DARI BACKEND ---
  const fetchData = async () => {
    try {
      // Bangun URL dengan query params
      const params = new URLSearchParams({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: searchTerm,
        filter_status: activeFilter
      });

      const response = await fetch(`http://127.0.0.1:8000/api/patients-data?${params}`);
      const result = await response.json();

      if (response.ok) {
        setPatients(result.patients);
        setStats(result.stats);
        setTotalPages(result.pagination.total_pages);
      }
    } catch (error) {
      console.error("Gagal mengambil data pasien:", error);
    }
  };

  // Panggil fetchData saat filter/page/search berubah
  useEffect(() => {
    fetchData();
  }, [currentPage, activeFilter, searchTerm]); // Dependency array

  // Reset ke halaman 1 jika filter/search berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchTerm]);

  // --- 2. FORMAT TANGGAL HARI INI ---
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className={styles.pageContainer}>
      {/* HEADER */}
      <header className={styles.header}>
        <div>
          <h2>Dashboard VITA-Scan</h2>
          {/* Tanggal Dinamis */}
          <p>{today}</p>
        </div>
        <button 
          className={styles.addPatientButton}
          onClick={() => navigate('/dashboard/input-data')}
        >
          <FiPlus /> Pasien
        </button>
      </header>

      {/* STAT CARDS (DATA DARI DB BULAN INI) */}
      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Total Pasien</p>
            <strong>{stats.total}</strong>
          </div>
          <div className={`${styles.statIconWrapper} ${styles.iconBlue}`}>
            <FaUserFriends />
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Normal</p>
            <strong>{stats.normal}</strong>
          </div>
          <div className={`${styles.statIconWrapper} ${styles.iconGreen}`}>
            <FiCheckCircle />
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Perlu Perhatian</p>
            <strong>{stats.warning}</strong>
          </div>
          <div className={`${styles.statIconWrapper} ${styles.iconOrange}`}>
            <FiAlertCircle />
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statInfo}>
            <p>Risiko Tinggi</p>
            <strong>{stats.bahaya}</strong>
          </div>
          <div className={`${styles.statIconWrapper} ${styles.iconRed}`}>
            <FiAlertTriangle />
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className={styles.filterBar}>
        <div className={styles.searchInput}>
          <FiSearch />
          <input 
            type="text" 
            placeholder="Cari Nama atau Telpon" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className={styles.filterButtons}>
          {['Semua', 'Normal', 'Perhatian', 'Risiko Tinggi'].map(filter => (
            <button 
              key={filter}
              className={`${styles.filterButton} ${activeFilter === filter ? styles.active : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* PATIENT LIST */}
      <div className={styles.patientListContainer}>
        <h3>Data Pasien</h3>
        <div className={styles.patientList}>
          {patients.length > 0 ? (
            patients.map((patient) => (
              <div className={styles.patientCard} key={patient.id}>
                <div className={styles.patientAvatar}>
                    {/* Inisial Nama */}
                    {patient.name ? patient.name.charAt(0).toUpperCase() : 'A'}
                </div>
                
                <div className={styles.patientDetails}>
                  <strong>{patient.name}</strong>
                  <span>{patient.age}</span>
                </div>
                
                <div className={styles.patientDetails}>
                  <strong>{patient.minggu}</strong>
                </div>

                <div className={styles.patientStatusTags}>
                  <span className={`${styles.statusTag} ${styles[patient.color]}`}>
                    {patient.status}
                  </span>
                </div>
                
                <div className={styles.patientDates}>
                  <strong>Kunjungan:</strong>
                  <span>{patient.kunjungan}</span>
                </div>
                
                <div className={styles.patientDates}>
                  <strong>Selanjutnya:</strong>
                  <span>{patient.selanjutnya}</span>
                </div>
                
                <div className={styles.patientActions}>
                  {/* Link Dinamis ke Detail */}
                  <Link 
                    to={
                        patient.status === 'Normal' ? `/dashboard/data-pasien/normal/${patient.id}` :
                        patient.status === 'Perlu Perhatian' ? `/dashboard/data-pasien/waspada/${patient.id}` :
                        `/dashboard/data-pasien/risiko-tinggi/${patient.id}`
                    } 
                    className={styles.actionLinkLihat}
                  >
                    <FiEye /> Lihat
                  </Link>
                  <button className={styles.actionLinkEdit}>Edit</button>
                </div>
              </div>
            ))
          ) : (
            <div style={{textAlign:'center', padding:'2rem', color:'#888'}}>
                Tidak ada data pasien ditemukan.
            </div>
          )}
        </div>
        
        {/* PAGINATION CONTROLS */}
        {totalPages > 1 && (
            <div className={styles.pagination}>
                <button 
                    className={styles.pageButton} 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                >
                    <FiChevronLeft /> Prev
                </button>
                
                <span className={styles.pageInfo}>
                    Halaman {currentPage} dari {totalPages}
                </span>
                
                <button 
                    className={styles.pageButton} 
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                >
                    Next <FiChevronRight />
                </button>
            </div>
        )}
      </div>

    </div>
  );
}

export default DataPasienPage;