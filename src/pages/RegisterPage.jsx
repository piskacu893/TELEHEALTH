// src/pages/RegisterPage.jsx (Layout Lebih Rapi)

import React, { useState } from 'react';
import styles from '../css/RegisterPage.module.css'; 
import logo from '../assets/div.svg';
import { Link, useNavigate } from 'react-router-dom';

function RegisterPage() { 
  const [role, setRole] = useState('dokter'); 
  const [formData, setFormData] = useState({
    nama: '',
    no_telepon: '',
    email: '', 
    alamat: '', 
    password: '',
    puskesmas: ''
  });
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
    setFormData(prevData => ({ ...prevData, puskesmas: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setIsLoading(true);

    try {
        const payload = {
            nama_lengkap: formData.nama,
            no_telepon: formData.no_telepon,
            email: formData.email, 
            alamat: formData.alamat, 
            password: formData.password,
            role: role,
            nama_faskes: formData.puskesmas
        };

        const response = await fetch('http://127.0.0.1:8000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok) {
            alert("Registrasi Berhasil! Silakan Login.");
            navigate('/login');
        } else {
            alert("Gagal: " + result.detail);
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Terjadi kesalahan koneksi ke server.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginCard}>
        <img src={logo} alt="VITA-Scan Logo" className={styles.logo} />
        <h2 className={styles.title}>Daftar Akun Baru</h2>

        <form className={styles.form} onSubmit={handleSubmit}>
          
          {/* PILIH ROLE */}
          <label className={styles.labelRole}>Pilih Role</label>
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

          {/* GRID 2 KOLOM (Nama & No Telpon) */}
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
                <label htmlFor="nama" className={styles.label}>Nama Lengkap</label>
                <input 
                type="text" id="nama" name="nama" required
                placeholder="Nama Lengkap" 
                className={styles.input}
                value={formData.nama} onChange={handleInputChange}
                />
            </div>
            <div className={styles.formGroup}>
                <label htmlFor="no_telepon" className={styles.label}>No. Telepon</label>
                <input 
                type="tel" id="no_telepon" name="no_telepon" required
                placeholder="08xx-xxxx-xxxx" 
                className={styles.input}
                value={formData.no_telepon} onChange={handleInputChange}
                />
            </div>
          </div>

          {/* GRID 2 KOLOM (Email & Faskes) */}
          <div className={styles.formRow}>
             <div className={styles.formGroup}>
                <label htmlFor="email" className={styles.label}>Email</label>
                <input 
                type="email" id="email" name="email" required
                placeholder="contoh@email.com" 
                className={styles.input}
                value={formData.email} onChange={handleInputChange}
                />
            </div>
            <div className={styles.formGroup}>
                <label htmlFor="puskesmas" className={styles.label}>
                {role === 'dokter' ? 'Puskesmas' : 'RS Rujukan'}
                </label>
                <input 
                type="text" id="puskesmas" name="puskesmas" required
                placeholder={role === 'dokter' ? 'Nama Puskesmas' : 'Nama RS'} 
                className={styles.input}
                value={formData.puskesmas} onChange={handleInputChange}
                />
            </div>
          </div>

          {/* ALAMAT (Full Width) */}
          <div className={styles.formGroup}>
            <label htmlFor="alamat" className={styles.label}>Alamat</label>
            <input 
              type="text" id="alamat" name="alamat" required
              placeholder="Alamat Lengkap" 
              className={styles.input}
              value={formData.alamat} onChange={handleInputChange}
            />
          </div>

          {/* PASSWORD (Full Width) */}
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <input 
              type="password" id="password" name="password" required
              placeholder="Buat Password" 
              className={styles.input}
              value={formData.password} onChange={handleInputChange}
            />
          </div>
          
          <button type="submit" className={styles.submitButton} disabled={isLoading}>
            {isLoading ? 'Mendaftar...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className={styles.footerLink}>
            Sudah Punya Akun? <Link to="/login">Masuk</Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;