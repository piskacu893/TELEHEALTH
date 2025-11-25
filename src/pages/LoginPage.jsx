// src/pages/LoginPage.jsx

import React, { useState } from 'react';
import styles from '../css/LoginPage.module.css';
import logo from '../assets/div.svg';
import { Link, useNavigate } from 'react-router-dom';

function LoginPage() {
  // State untuk Role yang DIPILIH user (lewat tombol)
  const [role, setRole] = useState('dokter'); 
  
  // State form tetap LENGKAP sesuai desain awal
  const [formData, setFormData] = useState({
    nama: '',
    no_telepon: '',
    password: '',
    puskesmas: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    // Reset input puskesmas saat ganti role (opsional, untuk UX)
    setFormData(prevData => ({ ...prevData, puskesmas: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setIsLoading(true);

    try {
        // Kita hanya kirim No Telepon & Password untuk verifikasi
        const payload = {
            no_telepon: formData.no_telepon,
            password: formData.password
        };

        const response = await fetch('http://127.0.0.1:8000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok) {
            const dbRole = result.user.role; // Role asli dari Database
            
            // --- VALIDASI ROLE PENTING ---
            // Cek apakah Role yang dipilih di tombol SAMA dengan Role di Database?
            if (dbRole !== role) {
                let pesanError = "";
                if (dbRole === 'dokter') {
                    pesanError = "Gagal Masuk: Akun ini terdaftar sebagai PUSKESMAS (Dokter KIA). Harap ubah pilihan role di atas.";
                } else {
                    pesanError = "Gagal Masuk: Akun ini terdaftar sebagai RUMAH SAKIT (SpOG). Harap ubah pilihan role di atas.";
                }
                alert(pesanError);
                setIsLoading(false);
                return; // STOP di sini, jangan redirect
            }

            // Jika Role Cocok, Lanjut Login
            localStorage.setItem('user', JSON.stringify(result.user));
            alert(`Selamat datang kembali, ${result.user.nama}!`);

            // Arahkan ke halaman yang sesuai
            if (dbRole === 'dokter') {
                navigate('/dashboard'); 
            } else if (dbRole === 'spog') {
                navigate('/dashboard-rs'); 
            }

        } else {
            // Jika password salah atau akun tidak ditemukan
            alert(result.detail);
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Gagal terhubung ke server.");
    } finally {
        setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prevShow => !prevShow);
  };

  return (
    <div className={styles.container}>
      <div className={`${styles.loginCard} ${styles.animated}`}>
        <img src={logo} alt="VITA-Scan Logo" className={styles.logo} />
        <h2 className={styles.title}>Masuk VITA-Scan</h2>

        <form className={styles.form} onSubmit={handleSubmit}>
          
          {/* PILIH ROLE */}
          <label className={styles.label}>Pilih Role</label>
          <div className={styles.roleSelector}>
            <button 
              type="button"
              className={`${styles.roleButton} ${role === 'dokter' ? styles.active : ''}`}
              onClick={() => handleRoleChange('dokter')} 
            >
              <strong>Dokter KIA / Bidan</strong>
              <span>Puskesmas</span>
            </button>
            <button 
              type="button"
              className={`${styles.roleButton} ${role === 'spog' ? styles.active : ''}`}
              onClick={() => handleRoleChange('spog')} 
            >
              <strong>SpOG Fetomaternal</strong>
              <span>Rumah Sakit Rujukan</span>
            </button>
          </div>

          {/* NAMA LENGKAP (Visual Saja) */}
          <div className={styles.formGroup}>
            <label htmlFor="nama" className={styles.label}>Nama Lengkap</label>
            <input 
              type="text" id="nama" name="nama"
              placeholder="Masukan Nama Lengkap" 
              className={styles.input}
              value={formData.nama} onChange={handleInputChange}
            />
          </div>

          {/* NO TELEPON (Digunakan untuk Login) */}
          <div className={styles.formGroup}>
            <label htmlFor="no_telepon" className={styles.label}>No Telpon</label>
            <input 
              type="tel" id="no_telepon" name="no_telepon" required
              placeholder="Masukan Nomor Telpon" 
              className={styles.input}
              value={formData.no_telepon} onChange={handleInputChange}
            />
          </div>

          {/* PASSWORD */}
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <div className={styles.passwordWrapper}>
              <input 
                type={showPassword ? "text" : "password"} 
                id="password" name="password" required
                placeholder="Masukan Password" 
                className={styles.input}
                value={formData.password} onChange={handleInputChange}
              />
              <span onClick={togglePasswordVisibility} className={styles.eyeIcon}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </span>
            </div>
          </div>
          
          {/* PUSKESMAS / RS (Visual Saja, Label berubah sesuai role) */}
          <div className={styles.formGroup}>
            <label htmlFor="puskesmas" className={styles.label}>
              {role === 'dokter' ? 'Puskesmas' : 'Rumah Sakit Rujukan'}
            </label>
            <input 
              type="text" id="puskesmas" name="puskesmas"
              placeholder={role === 'dokter' ? 'Nama Puskesmas' : 'Nama Rumah Sakit Rujukan'} 
              className={styles.input}
              value={formData.puskesmas} onChange={handleInputChange}
            />
          </div>
          
          <button type="submit" className={styles.submitButton} disabled={isLoading}>
            {isLoading ? 'Memuat...' : 'Masuk'}
          </button>
        
        </form>

        <Link to="/register" className={styles.registerLink}>
          Belum punya akun? Daftar Baru
        </Link>
      </div>
    </div>
  );
}

export default LoginPage;