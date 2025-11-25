// src/components/Sidebar.jsx

import React from "react";
import { Link } from "react-router-dom"; 
import styles from "../css/Dashboard.module.css";
import {
  FiLayout, FiUsers, FiPlusSquare, FiCpu, FiPhone, FiFileText, FiUser
} from "react-icons/fi";
import logo from "../assets/div.svg";

const menuItems = [
  { icon: <FiLayout />, name: "Dashboard", path: "/dashboard" },
  { icon: <FiUsers />, name: "Data Pasien", path: "/dashboard/data-pasien" },
  { icon: <FiPlusSquare />, name: "Input Data", path: "/dashboard/input-data" },
  { icon: <FiCpu />, name: "Analisis AI", path: "/dashboard/analisis-ai" },
  { icon: <FiPhone />, name: "Telehealth", path: "/dashboard/telehealth" },
  { icon: <FiFileText />, name: "Laporan", path: "/dashboard/laporan" },
  { icon: <FiUser />, name: "Profile", path: "/dashboard/profile" },
];

// TERIMA PROPS: isMobileOpen, onClose
function Sidebar({ activeMenu, isMobileOpen, onClose }) {
  
  const storedUser = JSON.parse(localStorage.getItem('user'));
  const initials = storedUser && storedUser.nama ? storedUser.nama.substring(0, 2).toUpperCase() : "DR";
  const userName = storedUser ? storedUser.nama : "Dr. Rima";

  return (
    // JIKA isMobileOpen TRUE, TAMBAHKAN CLASS .open
    <aside className={`${styles.sidebar} ${isMobileOpen ? styles.open : ''}`}>
      
      <div className={styles.sidebarTop}>
        <img src={logo} alt="VITA-Scan Logo" className={styles.sidebarLogo} />
        <div className={styles.sidebarBrand}>
          <span className={styles.brandTitle}>VITA-Scan</span>
          <span className={styles.brandSubtitle}>AI Maternal Health</span>
        </div>
      </div>

      <nav className={styles.menuNav}>
        <ul>
          {menuItems.map((item, index) => (
            <li key={index}> 
              <Link
                to={item.path}
                className={
                  item.name === activeMenu
                    ? styles.menuItemActive
                    : styles.menuItem
                }
                // TUTUP MENU SAAT LINK DIKLIK
                onClick={onClose}
              >
                {item.icon}
                <span className={styles.menuText}>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.sidebarBottom}>
        <div className={styles.userProfile}>
          <div className={styles.userAvatar}>{initials}</div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{userName}</span>
            <span className={styles.userRole}>Puskesmas Beji</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;