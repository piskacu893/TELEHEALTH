// src/pages/ProfilePage.jsx (Data Real dari Database)

import React, { useState, useEffect } from 'react';
import styles from '../css/ProfilePage.module.css';
import { FiLogOut, FiUser, FiEdit, FiSave } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

function ProfilePage() {
  const navigate = useNavigate();
  
  // 1. AMBIL ID USER DARI SESI LOGIN (LOCALSTORAGE)
  const storedUser = JSON.parse(localStorage.getItem('user'));
  const userId = storedUser ? storedUser.id : null;

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // State Form (Sesuai kolom database)
  const [formData, setFormData] = useState({
    nama_lengkap: "",
    no_telepon: "",
    email: "",
    nama_faskes: "",
    alamat: "",
    role: "" 
  });

  // 2. FETCH DATA DARI DATABASE SAAT HALAMAN DIBUKA
  useEffect(() => {
    if (!userId) {
        // Jika tidak ada sesi login, tendang ke halaman login
        navigate('/login');
        return;
    }

    const fetchProfile = async () => {
        try {
            // Panggil API Backend untuk minta data user berdasarkan ID
            const response = await fetch(`http://127.0.0.1:8000/api/user/${userId}`);
            
            if (response.ok) {
                const data = await response.json();
                // Isi form dengan data dari database
                setFormData({
                    nama_lengkap: data.nama_lengkap || "",
                    no_telepon: data.no_telepon || "",
                    email: data.email || "",
                    nama_faskes: data.nama_faskes || "",
                    alamat: data.alamat || "",
                    role: data.role || ""
                });
            } else {
                console.error("Gagal mengambil data profil");
            }
        } catch (error) {
            console.error("Error koneksi:", error);
        }
    };

    fetchProfile();
  }, [userId, navigate]);


  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [id]: value
    }));
  };

  // 3. SIMPAN PERUBAHAN KE DATABASE
  const handleToggleEdit = async () => {
    if (isEditing) {
      setIsLoading(true);
      try {
          const response = await fetch(`http://127.0.0.1:8000/api/user/${userId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(formData)
          });

          if (response.ok) {
              alert("Profil berhasil diperbarui!");
              
              // Update juga localStorage agar data sesi tetap sinkron (opsional tapi bagus)
              if (storedUser) {
                const updatedSession = { ...storedUser, nama: formData.nama_lengkap, faskes: formData.nama_faskes };
                localStorage.setItem('user', JSON.stringify(updatedSession));
              }

          } else {
              const err = await response.json();
              alert("Gagal memperbarui profil: " + err.detail);
          }
      } catch (error) {
          console.error("Error:", error);
          alert("Terjadi kesalahan koneksi.");
      } finally {
          setIsLoading(false);
      }
    }
    
    setIsEditing(!isEditing); 
  };
  
  const handleLogout = () => {
    // Hapus semua data sesi saat logout
    localStorage.clear(); 
    navigate('/login'); 
  };

  // --- LOGIKA TAMPILAN AVATAR (INISIAL NAMA) ---
  const getInitials = (name) => {
    if (!name) return "US"; 
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const avatarText = getInitials(formData.nama_lengkap);
  // ---------------------------------------------

  const roleText = formData.role === 'spog' ? 'SpOG Fetomaternal' : 'Dokter Kesehatan Ibu dan Anak';

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div>
          <h1>Profil</h1>
          <p>Kelola Informasi Akun</p>
        </div>
        <button className={styles.logoutButton} onClick={handleLogout}>
          <FiLogOut /> LogOut
        </button>
      </header>

      <div className={styles.profileCard}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>
            <FiUser /> Informasi Profil
          </h3>
          <button className={styles.editButton} onClick={handleToggleEdit} disabled={isLoading}>
            {isEditing ? <FiSave /> : <FiEdit />}
            {isEditing ? (isLoading ? 'Menyimpan...' : 'Simpan') : 'Edit'}
          </button>
        </div>

        {/* DATA DIRI RINGKAS */}
        <div className={styles.profileInfo}>
          <div className={styles.profileAvatar}>{avatarText}</div>
          <div className={styles.profileName}>
            <strong>{formData.nama_lengkap}</strong>
            <span>{roleText}</span>
            <span>{formData.nama_faskes}</span>
          </div>
        </div>

        {/* FORM INPUT DATABASE */}
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label htmlFor="nama_lengkap">Nama Lengkap</label>
            <input 
              type="text" id="nama_lengkap" 
              value={formData.nama_lengkap} 
              onChange={handleInputChange} disabled={!isEditing} 
            />
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="no_telepon">No. Telepon (ID Login)</label>
            <input 
              type="text" id="no_telepon" 
              value={formData.no_telepon} 
              onChange={handleInputChange} disabled={!isEditing} 
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input 
              type="email" id="email" 
              value={formData.email} 
              onChange={handleInputChange} disabled={!isEditing} 
              placeholder="Belum diisi"
            />
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="nama_faskes">Faskes (Puskesmas/RS)</label>
            <input 
              type="text" id="nama_faskes" 
              value={formData.nama_faskes} 
              onChange={handleInputChange} disabled={!isEditing} 
            />
          </div>
          
          <div className={`${styles.formGroup} ${styles.fullWidth}`}>
            <label htmlFor="alamat">Alamat</label>
            <input 
              type="text" id="alamat" 
              value={formData.alamat} 
              onChange={handleInputChange} disabled={!isEditing} 
              placeholder="Belum diisi"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;