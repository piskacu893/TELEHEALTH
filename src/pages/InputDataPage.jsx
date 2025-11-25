// src/pages/InputDataPage.jsx (Support Kamera & Video)

import React, { useState, useRef } from 'react';
import styles from '../css/InputDataPage.module.css';
import { 
  FiUser, FiBarChart, FiHeart, FiUpload, 
  FiAlertCircle, FiCpu, FiSave, FiX, FiCamera, FiImage, FiVideo
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

function InputDataPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  
  // Dua Ref berbeda untuk Upload File dan Kamera Langsung
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // State Preview
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileType, setFileType] = useState(null); // 'image' atau 'video'

  const [formData, setFormData] = useState({
    nama_lengkap: "",
    usia: "",
    usia_kehamilan: "",
    kunjungan_ke: "",
    riwayat_penyakit: "",
    tfu: "",
    berat_badan: "",
    efw: "",
    ac: "",
    hc: "",
    fl: "",
    afi: "",
    keluhan: "",
    catatan: "",
    usg_image: "" // Base64 string
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  // --- FUNGSI HANDLE FILE (Foto/Video) ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Tentukan tipe file untuk preview
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      setFileType(type);

      // Buat URL Preview (lebih cepat tampil)
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      // Konversi ke Base64 untuk dikirim ke Backend
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
            ...prev,
            usg_image: reader.result 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger Upload Galeri
  const triggerUpload = () => {
    fileInputRef.current.click();
  };

  // Trigger Kamera Langsung
  const triggerCamera = () => {
    cameraInputRef.current.click();
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation(); 
    setPreviewUrl(null);
    setFileType(null);
    setFormData(prev => ({ ...prev, usg_image: "" }));
    
    // Reset inputs
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const handleProcess = async () => {
    if (!formData.nama_lengkap || !formData.usia) {
      alert("Mohon lengkapi Nama dan Usia.");
      return;
    }

    setIsLoading(true);

    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      const dokterId = storedUser ? storedUser.id : null;
      const payload = {
        dokter_id: dokterId,
        nama_lengkap: formData.nama_lengkap,
        usia: Number(formData.usia) || 0,
        no_telepon: "08123456789", 
        usia_kehamilan: Number(formData.usia_kehamilan) || 0,
        kunjungan_ke: Number(formData.kunjungan_ke) || 1,
        riwayat_penyakit: formData.riwayat_penyakit || "-",
        tfu: parseFloat(formData.tfu) || 0,
        berat_badan: parseFloat(formData.berat_badan) || 0,
        efw: parseFloat(formData.efw) || 0,
        ac: parseFloat(formData.ac) || 0,
        hc: parseFloat(formData.hc) || 0,
        fl: parseFloat(formData.fl) || 0,
        afi: parseFloat(formData.afi) || 0,
        keluhan: formData.keluhan || "-",
        catatan: formData.catatan || "-",
        usg_image: formData.usg_image
      };

      const response = await fetch('http://127.0.0.1:8000/api/process-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        if (result.warning_msg) alert(result.warning_msg); 
        else alert(`Analisis Selesai!\nHasil: ${result.ai_result}`);

        const analysisData = {
          patientData: payload,
          aiResult: result,
          chartDataFromDB: result.chart_data,
          timestamp: new Date().getTime()
        };
        localStorage.setItem('lastAnalysis', JSON.stringify(analysisData));
        navigate('/dashboard/analisis-ai', { state: analysisData });
      } else {
        alert("Gagal memproses data: " + result.detail);
      }

    } catch (error) {
      console.error("Error:", error);
      alert("Gagal terhubung ke server AI.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <h1>Dashboard VITA-Scan</h1>
        <p>Masukan Data Keseharian Untuk Analisis AI</p>
      </header>

      <div className={styles.formGrid}>
        {/* Card: Informasi Profil */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>
            <span className={`${styles.cardIcon} ${styles.iconBlue}`}><FiUser /></span> 
            Informasi Profil
          </h3>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="nama_lengkap">Nama Lengkap</label>
              <input type="text" id="nama_lengkap" placeholder="Masukan Nama Lengkap" value={formData.nama_lengkap} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="usia">Usia (Tahun)</label>
              <input type="number" id="usia" placeholder="Contoh: 38" value={formData.usia} onChange={handleChange} />
            </div>
          </div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="usia_kehamilan">Usia Kehamilan (Minggu)</label>
              <input type="number" id="usia_kehamilan" placeholder="Contoh: 32" value={formData.usia_kehamilan} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="kunjungan_ke">Kunjungan Ke</label>
              <input type="number" id="kunjungan_ke" placeholder="Contoh: 2" value={formData.kunjungan_ke} onChange={handleChange} />
            </div>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="riwayat_penyakit">Riwayat Penyakit Komorbid</label>
            <input type="text" id="riwayat_penyakit" placeholder="Penyakit Komorbid" value={formData.riwayat_penyakit} onChange={handleChange} />
          </div>
        </div>

        {/* Card: Pengukuran Fisik */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>
            <span className={`${styles.cardIcon} ${styles.iconGreen}`}><FiBarChart /></span> 
            Pengukuran Fisik
          </h3>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="tfu">TFU (cm)</label>
              <input type="number" id="tfu" placeholder="Contoh: 32" value={formData.tfu} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="berat_badan">Berat Badan (kg)</label>
              <input type="number" id="berat_badan" placeholder="10" value={formData.berat_badan} onChange={handleChange} />
            </div>
          </div>
        </div>

        {/* Card: Hasil USG */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>
            <span className={`${styles.cardIcon} ${styles.iconRed}`}><FiHeart /></span>
            Hasil USG
          </h3>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="efw">EFW</label>
              <input type="number" id="efw" placeholder="Contoh: 72" value={formData.efw} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="ac">AC</label>
              <input type="number" id="ac" placeholder="Contoh: 72" value={formData.ac} onChange={handleChange} />
            </div>
          </div>
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="hc">HC</label>
              <input type="number" id="hc" placeholder="Contoh: 72" value={formData.hc} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="fl">FL</label>
              <input type="number" id="fl" placeholder="Contoh: 72" value={formData.fl} onChange={handleChange} />
            </div>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="afi">AFI</label>
            <input type="number" id="afi" placeholder="Contoh: 72" value={formData.afi} onChange={handleChange} />
          </div>
        </div>

        {/* --- CARD SCAN (FITUR BARU) --- */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>
            <span className={`${styles.cardIcon} ${styles.iconPurple}`}><FiUpload /></span>
            Scan Pindai Hasil USG
          </h3>
          
          {/* Input File Tersembunyi */}
          <input 
            type="file" 
            accept="image/*,video/*" 
            ref={fileInputRef} 
            style={{display: 'none'}} 
            onChange={handleFileChange}
          />
          {/* Input Kamera Tersembunyi (capture environment = kamera belakang) */}
          <input 
            type="file" 
            accept="image/*"
            capture="environment"
            ref={cameraInputRef} 
            style={{display: 'none'}} 
            onChange={handleFileChange}
          />

          <div className={styles.dropzoneContainer}>
            {previewUrl ? (
              // Tampilan Preview (Gambar atau Video)
              <div className={styles.imagePreviewWrapper}>
                {fileType === 'video' ? (
                   <video src={previewUrl} controls className={styles.previewMedia} />
                ) : (
                   <img src={previewUrl} alt="Preview USG" className={styles.previewMedia} />
                )}
                <button type="button" className={styles.removeBtn} onClick={handleRemoveFile}>
                  <FiX /> Hapus File
                </button>
              </div>
            ) : (
              // Tampilan Tombol Pilihan
              <div className={styles.dropzoneActions}>
                 <div className={styles.dropzoneBox} onClick={triggerUpload}>
                    <FiImage className={styles.actionIcon}/>
                    <span>Upload Foto/Video</span>
                 </div>
                 <div className={styles.dropzoneBox} onClick={triggerCamera}>
                    <FiCamera className={styles.actionIcon}/>
                    <span>Ambil Foto Langsung</span>
                 </div>
              </div>
            )}
          </div>
        </div>
        {/* --- BATAS FITUR BARU --- */}

        <div className={styles.card}>
          <h3 className={styles.cardTitle}>
            <span className={`${styles.cardIcon} ${styles.iconYellow}`}><FiAlertCircle /></span>
            Informasi Tambahan
          </h3>
          <div className={styles.formGroup}>
            <label htmlFor="keluhan">Keluhan Pasien</label>
            <textarea id="keluhan" rows="3" placeholder="Masukan Keluhan..." value={formData.keluhan} onChange={handleChange}></textarea>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="catatan">Catatan Dokter</label>
            <textarea id="catatan" rows="3" placeholder="Tambahkan Catatan..." value={formData.catatan} onChange={handleChange}></textarea>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <button type="button" className={styles.saveButton}><FiSave /> Simpan</button>
        <button type="button" className={styles.submitButton} onClick={handleProcess} disabled={isLoading}>
          <FiCpu /> {isLoading ? 'Memproses...' : 'Proses Dengan AI'}
        </button>
      </footer>
    </div>
  );
}

export default InputDataPage;