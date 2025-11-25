# backend/main.py (Final Fix: Error Report NoneType)

import pickle
import mysql.connector
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import warnings
import numpy as np
from passlib.context import CryptContext 
from datetime import date, datetime, timedelta
import calendar

# Abaikan warning
warnings.filterwarnings("ignore")

# --- 1. KONFIGURASI DATABASE ---
db_config = {
    'host': '127.0.0.1',
    'port': 8111, # Sesuaikan port jika beda (misal 3307)
    'user': 'root',
    'password': '',
    'database': 'vitascan_db'
}

# --- 2. INISIALISASI APP & KEAMANAN ---
app = FastAPI()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model AI
model = None
try:
    with open("hybrid_model.pkcls", "rb") as f:
        model = pickle.load(f)
    print("\n✅ [INFO] Model AI berhasil dimuat!\n")
except Exception as e:
    print(f"\n❌ [ERROR] Gagal memuat model: {e}")

# --- 3. MODEL DATA (PYDANTIC) ---

class UserRegister(BaseModel):
    nama_lengkap: str
    no_telepon: str 
    email: str     
    alamat: str    
    password: str
    role: str 
    nama_faskes: str

class UserLogin(BaseModel):
    no_telepon: str 
    password: str

class UserUpdate(BaseModel):
    nama_lengkap: str
    no_telepon: str
    email: str
    alamat: str
    nama_faskes: str
    role: str 

class CheckupData(BaseModel):
    dokter_id: int | None = None # <-- TAMBAHAN PENTING
    nama_lengkap: str
    usia: int
    no_telepon: str | None = None
    usia_kehamilan: int
    kunjungan_ke: int
    riwayat_penyakit: str | None = None
    tfu: float
    berat_badan: float
    efw: float
    ac: float
    hc: float
    fl: float
    afi: float
    keluhan: str | None = None
    catatan: str | None = None
    usg_image: str | None = None

class ScheduleData(BaseModel):
    nama_lengkap: str
    tanggal: str
    keterangan: str


# --- 4. FUNGSI HELPER ---

def get_db_connection():
    return mysql.connector.connect(**db_config)

def get_password_hash(password):
    return pwd_context.hash(password[:72])

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password[:72], hashed_password)

def get_or_create_patient(cursor, data):
    cursor.execute("SELECT id FROM patients WHERE nama = %s", (data.nama_lengkap,))
    row = cursor.fetchone()
    if row:
        return row[0]
    else:
        cursor.execute(
            "INSERT INTO patients (nama, usia, no_telepon, riwayat_komorbid) VALUES (%s, %s, %s, %s)",
            (data.nama_lengkap, data.usia, data.no_telepon, data.riwayat_penyakit)
        )
        return cursor.lastrowid

def get_patient_history_list(cursor, patient_id):
    cursor.execute(
        "SELECT usia_kehamilan_minggu, tfu_cm FROM checkups WHERE patient_id = %s ORDER BY id ASC",
        (patient_id,)
    )
    return cursor.fetchall()

def get_ohe(val):
    if val == 0: return [1, 0]
    return [0, 1]


# --- 5. API ENDPOINTS ---

@app.get("/")
def read_root():
    return {"message": "Server VITA-Scan AI Siap!", "status": "online"}

# --- AUTH ---
@app.post("/api/register")
def register_user(user: UserRegister):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id FROM users WHERE no_telepon = %s", (user.no_telepon,))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Nomor Telepon sudah terdaftar.")
        
        hashed_password = get_password_hash(user.password)
        
        sql = "INSERT INTO users (nama_lengkap, no_telepon, email, alamat, password_hash, role, nama_faskes) VALUES (%s, %s, %s, %s, %s, %s, %s)"
        val = (user.nama_lengkap, user.no_telepon, user.email, user.alamat, hashed_password, user.role, user.nama_faskes)
        cursor.execute(sql, val)
        conn.commit()
        return {"status": "success", "message": "Registrasi berhasil!"}
    except Exception as e:
        conn.rollback()
        print("Error Register:", e)
        if not isinstance(e, HTTPException): raise HTTPException(status_code=500, detail=str(e))
        raise e
    finally:
        cursor.close()
        conn.close()

@app.post("/api/login")
def login_user(user: UserLogin):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True) 
    try:
        cursor.execute("SELECT * FROM users WHERE no_telepon = %s", (user.no_telepon,))
        db_user = cursor.fetchone()
        
        if not db_user: raise HTTPException(status_code=404, detail="Nomor Telepon tidak ditemukan.")
        if not verify_password(user.password, db_user['password_hash']): raise HTTPException(status_code=401, detail="Password salah.")
            
        return {
            "status": "success",
            "message": "Login berhasil",
            "user": {
                "id": db_user['id'],
                "nama": db_user['nama_lengkap'],
                "no_telepon": db_user['no_telepon'],
                "email": db_user['email'],
                "alamat": db_user['alamat'],
                "role": db_user['role'], 
                "faskes": db_user['nama_faskes']
            }
        }
    except Exception as e:
        if not isinstance(e, HTTPException): raise HTTPException(status_code=500, detail=str(e))
        raise e
    finally:
        cursor.close()
        conn.close()

# --- PROFIL ---
@app.get("/api/user/{user_id}")
def get_user_profile(user_id: int):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, nama_lengkap, no_telepon, email, alamat, nama_faskes, role FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        if not user: raise HTTPException(status_code=404, detail="User tidak ditemukan")
        return user
    finally:
        cursor.close()
        conn.close()

@app.put("/api/user/{user_id}")
def update_user_profile(user_id: int, data: UserUpdate):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        sql = """
            UPDATE users 
            SET nama_lengkap=%s, no_telepon=%s, email=%s, alamat=%s, nama_faskes=%s 
            WHERE id=%s
        """
        val = (data.nama_lengkap, data.no_telepon, data.email, data.alamat, data.nama_faskes, user_id)
        cursor.execute(sql, val)
        conn.commit()
        return {"status": "success", "message": "Profil berhasil diperbarui"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

# --- DASHBOARD STATS (FIXED: Added Calendar Logic) ---
@app.get("/api/dashboard-stats")
def get_dashboard_stats():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Stats Dasar
        cursor.execute("SELECT COUNT(DISTINCT patient_id) as total FROM checkups WHERE MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE()) AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())")
        res_total = cursor.fetchone(); total_pasien = res_total['total'] if res_total else 0
        
        cursor.execute("SELECT COUNT(DISTINCT patient_id) as total FROM checkups WHERE label_iugr_prediksi = 1")
        res_risiko = cursor.fetchone(); risiko_tinggi = res_risiko['total'] if res_risiko else 0
        
        cursor.execute("SELECT COUNT(*) as total FROM schedules WHERE tanggal_jadwal = CURRENT_DATE()")
        res_konsul = cursor.fetchone(); konsultasi_hari_ini = res_konsul['total'] if res_konsul else 0
        
        cursor.execute("SELECT COUNT(*) as total FROM checkups WHERE DATE(tanggal_kunjungan) = CURRENT_DATE()")
        res_analisis = cursor.fetchone(); analisis_hari_ini = res_analisis['total'] if res_analisis else 0
        
        # Recent Patients
        cursor.execute("SELECT c.id, p.nama, p.usia, c.tanggal_kunjungan, c.skor_kepercayaan FROM checkups c JOIN patients p ON c.patient_id = p.id ORDER BY c.id DESC LIMIT 3")
        recent_patients = cursor.fetchall()
        formatted_patients = []
        for p in recent_patients:
            skor = p['skor_kepercayaan']; status = "Normal"; color = "green"
            if skor > 0.65: status, color = "Risiko Tinggi", "red"
            elif skor > 0.35: status, color = "Perlu Perhatian", "orange"
            formatted_patients.append({ "id": p['id'], "name": p['nama'], "age": f"{p['usia']} tahun", "time": p['tanggal_kunjungan'], "status": status, "color": color })

        # --- CHART DATA (Harian di Bulan Ini) ---
        cursor.execute("""
            SELECT DATE_FORMAT(tanggal_kunjungan, '%e') as day, COUNT(*) as count
            FROM checkups
            WHERE MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE())
            AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())
            GROUP BY day
            ORDER BY day ASC
        """)
        daily_data = cursor.fetchall()
        
        # Generate labels 1..30/31
        today = date.today()
        last_day = calendar.monthrange(today.year, today.month)[1] # Butuh import calendar
        
        chart_labels = [str(i) for i in range(1, last_day + 1)]
        chart_values = [0] * last_day
        
        for row in daily_data:
            day_idx = int(row['day']) - 1
            if 0 <= day_idx < last_day:
                chart_values[day_idx] = row['count']

        return {
            "total_pasien": total_pasien,
            "risiko_tinggi": risiko_tinggi,
            "konsultasi_hari_ini": konsultasi_hari_ini,
            "analisis_hari_ini": analisis_hari_ini,
            "recent_patients": formatted_patients,
            "chart_data": {
                "labels": chart_labels,
                "data": chart_values
            }
        }
    except Exception as e:
        print("Error Dashboard:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

# --- API DASHBOARD RUMAH SAKIT (RS) ---
# --- API DASHBOARD RS (PERBAIKAN LOGIKA STATUS) ---

# --- API DASHBOARD RS (PERBAIKAN LOGIKA HARI INI & BULAN INI) ---
@app.get("/api/rs/stats")
def get_rs_dashboard_stats():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Urgent (Bahaya) - PER BULAN INI
        cursor.execute("""
            SELECT COUNT(*) as total FROM checkups 
            WHERE label_iugr_prediksi = 1 
            AND skor_kepercayaan > 0.65 
            AND MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE())
            AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())
        """)
        urgent = cursor.fetchone()['total']
        
        # 2. Warning (Peringatan) - PER BULAN INI
        cursor.execute("""
            SELECT COUNT(*) as total FROM checkups 
            WHERE label_iugr_prediksi = 1 
            AND skor_kepercayaan <= 0.65 
            AND MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE())
            AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())
        """)
        warning = cursor.fetchone()['total']
        
        # 3. Normal - PER BULAN INI
        cursor.execute("""
            SELECT COUNT(*) as total FROM checkups 
            WHERE label_iugr_prediksi = 0 
            AND MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE())
            AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())
        """)
        normal = cursor.fetchone()['total']
        
        # 4. Total Hari Ini (Bahaya + Peringatan) - PER HARI INI
        # Mengambil data checkup yang masuk HARI INI dengan status risiko
        cursor.execute("""
            SELECT COUNT(DISTINCT patient_id) as total 
            FROM checkups 
            WHERE label_iugr_prediksi = 1 
            AND DATE(tanggal_kunjungan) = CURRENT_DATE()
        """)
        total_hari_ini = cursor.fetchone()['total']
        
        return { "urgent": urgent, "warning": warning, "normal": normal, "total_hari_ini": total_hari_ini }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()









# --- API LIST PASIEN URGENT (JOIN USERS untuk Nama Puskesmas) ---# GANTI FUNGSI INI DI DALAM backend/main.py

# --- API LIST PASIEN URGENT (FILTER PER HARI INI) ---
@app.get("/api/rs/urgent-patients")
def get_rs_urgent_patients():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Ambil pasien Urgent/Warning HANYA UNTUK HARI INI
        query = """
            SELECT p.id, p.nama as name, c.usia_kehamilan_minggu as minggu, 
                   c.tanggal_kunjungan as tgl, c.tfu_cm, c.efw_gram, c.efw_centile, 
                   c.label_iugr_prediksi, c.skor_kepercayaan, c.status_analisis,
                   p.riwayat_komorbid, p.usia,
                   u.nama_faskes 
            FROM checkups c
            JOIN patients p ON c.patient_id = p.id
            LEFT JOIN users u ON c.dokter_id = u.id 
            WHERE c.label_iugr_prediksi = 1
            AND DATE(c.tanggal_kunjungan) = CURRENT_DATE() -- Filter Hari Ini
            ORDER BY c.tanggal_kunjungan DESC
        """
        cursor.execute(query)
        patients = cursor.fetchall()
        result = []
        for p in patients:
            # Logika status
            status = "Urgent" if p['skor_kepercayaan'] > 0.65 else "Warning"
            if p['status_analisis']: 
                if "Bahaya" in p['status_analisis']: status = "Urgent"
                elif "Waspada" in p['status_analisis']: status = "Warning"
            
            puskesmas = p['nama_faskes'] if p['nama_faskes'] else "Puskesmas Pengirim"
            diagnosa = "IUGR Terdeteksi" if status == "Urgent" else "Perlu Observasi"

            result.append({
                "id": p['id'], 
                "name": p['name'], 
                "minggu": str(p['minggu']), 
                "rs": puskesmas, 
                "tgl": p['tgl'].strftime("%Y-%m-%d %H:%M"), 
                "status": status, 
                "diagnosa": diagnosa,
                "usia": str(p['usia']), 
                "tfu": f"{p['tfu_cm']} cm", 
                "efw": str(p['efw_gram']), 
                "efw_z": str(p['efw_centile']),
                "risiko": "Risiko Tinggi" if status == "Urgent" else "Sedang", 
                "komorbid": p['riwayat_komorbid'] or "-", 
                "chatHistory": [] 
            })
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()
        





# --- API LAPORAN (LOGIKA FINAL & LENGKAP) ---
@app.get("/api/reports")
def get_reports(start_date: str = None, end_date: str = None, period: str = "Bulanan"):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        def safe_val(val): return val if val is not None else 0
        def calc_percentage(current, previous):
            c, p = safe_val(current), safe_val(previous)
            if p == 0: return 0
            return ((c - p) / p) * 100

        # 1. Stats Card (Bulan Ini vs Bulan Lalu)
        cursor.execute("SELECT COUNT(DISTINCT patient_id) as total_pasien, COUNT(id) as total_kunjungan, SUM(CASE WHEN label_iugr_prediksi = 1 THEN 1 ELSE 0 END) as risiko_tinggi FROM checkups WHERE MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE()) AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())")
        curr = cursor.fetchone() or {}
        cursor.execute("SELECT COUNT(DISTINCT patient_id) as total_pasien, COUNT(id) as total_kunjungan, SUM(CASE WHEN label_iugr_prediksi = 1 THEN 1 ELSE 0 END) as risiko_tinggi FROM checkups WHERE MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE() - INTERVAL 1 MONTH) AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE() - INTERVAL 1 MONTH)")
        prev = cursor.fetchone() or {}

        stats = {
            "total_pasien": { "value": safe_val(curr.get('total_pasien')), "change": round(calc_percentage(curr.get('total_pasien'), prev.get('total_pasien')), 1) },
            "risiko_tinggi": { "value": safe_val(curr.get('risiko_tinggi')), "change": round(calc_percentage(curr.get('risiko_tinggi'), prev.get('risiko_tinggi')), 1) },
            "kunjungan": { "value": safe_val(curr.get('total_kunjungan')), "change": round(calc_percentage(curr.get('total_kunjungan'), prev.get('total_kunjungan')), 1) },
            "analisis_ai": { "value": safe_val(curr.get('total_kunjungan')), "change": round(calc_percentage(curr.get('total_kunjungan'), prev.get('total_kunjungan')), 1) }
        }

        # 2. Chart Data (Logika Pengisian Otomatis / Filling Gaps)
        
        # Default Date jika kosong
        if not start_date: start_date = f"{date.today().year}-01-01"
        if not end_date: end_date = f"{date.today().year}-12-31"

        # Tentukan Format & Interval SQL
        sql_format = "%Y-%m" # Default Bulanan
        
        # Logic Pembangkit Label (Agar Chart tidak kosong/bolong)
        generated_labels = []
        s_date = datetime.strptime(start_date, "%Y-%m-%d")
        e_date = datetime.strptime(end_date, "%Y-%m-%d")

        if period == "Tahunan":
            sql_format = "%Y"
            # Generate tahun dari start sampai end
            curr_date = s_date
            while curr_date.year <= e_date.year:
                generated_labels.append(str(curr_date.year))
                curr_date = curr_date.replace(year=curr_date.year + 1)
                
        elif period == "Mingguan":
            sql_format = "%Y-%m-%d" # Harian untuk view mingguan
            # Generate hari dari start sampai end
            curr_date = s_date
            while curr_date <= e_date:
                generated_labels.append(curr_date.strftime("%Y-%m-%d"))
                curr_date += timedelta(days=1)
                
        else: # Bulanan
            sql_format = "%Y-%m"
            # Generate bulan
            curr_date = s_date
            while curr_date <= e_date:
                generated_labels.append(curr_date.strftime("%Y-%m"))
                # Tambah 1 bulan (trik sederhana)
                if curr_date.month == 12:
                    curr_date = curr_date.replace(year=curr_date.year+1, month=1)
                else:
                    curr_date = curr_date.replace(month=curr_date.month+1)

        # Query Database (Gunakan DATE() untuk mencakup seluruh jam di hari terakhir)
        query_chart = f"""
            SELECT 
                DATE_FORMAT(tanggal_kunjungan, '{sql_format}') as label,
                COUNT(DISTINCT patient_id) as total_pasien,
                SUM(CASE WHEN label_iugr_prediksi = 1 THEN 1 ELSE 0 END) as total_risiko
            FROM checkups
            WHERE DATE(tanggal_kunjungan) BETWEEN %s AND %s
            GROUP BY label
            ORDER BY label ASC
        """
        cursor.execute(query_chart, (start_date, end_date))
        chart_rows = cursor.fetchall()

        # Mapping hasil query ke dictionary untuk akses cepat
        data_map = {row['label']: row for row in chart_rows}

        # Susun Data Final (Menggabungkan Label Lengkap + Data DB)
        final_labels = []
        data_total = []
        data_risiko = []

        for label in generated_labels:
            final_labels.append(label)
            if label in data_map:
                data_total.append(data_map[label]['total_pasien'])
                data_risiko.append(data_map[label]['total_risiko'])
            else:
                data_total.append(0) # Isi 0 jika tidak ada data
                data_risiko.append(0)

        return { 
            "stats": stats, 
            "chart": { 
                "labels": final_labels, 
                "datasets": [ 
                    {"label": "Total Pasien", "data": data_total, "color": "blue"}, 
                    {"label": "Risiko Tinggi", "data": data_risiko, "color": "red"} 
                ] 
            } 
        }

    except Exception as e:
        print("Error Report:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally: cursor.close(); conn.close()



# --- API DATA PASIEN (LIST & PAGINATION) ---
@app.get("/api/patients-data")
def get_patients_data(page: int = 1, limit: int = 7, search: str = "", filter_status: str = "Semua"):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        offset = (page - 1) * limit
        
        cursor.execute("""
            SELECT 
                COUNT(DISTINCT c.patient_id) as total,
                SUM(CASE WHEN c.label_iugr_prediksi = 0 AND c.skor_kepercayaan <= 0.35 THEN 1 ELSE 0 END) as normal,
                SUM(CASE WHEN c.label_iugr_prediksi = 1 AND c.skor_kepercayaan > 0.35 AND c.skor_kepercayaan <= 0.65 THEN 1 ELSE 0 END) as warning,
                SUM(CASE WHEN c.label_iugr_prediksi = 1 AND c.skor_kepercayaan > 0.65 THEN 1 ELSE 0 END) as bahaya
            FROM checkups c
            INNER JOIN (
                SELECT patient_id, MAX(id) as max_id 
                FROM checkups 
                WHERE MONTH(tanggal_kunjungan) = MONTH(CURRENT_DATE()) 
                AND YEAR(tanggal_kunjungan) = YEAR(CURRENT_DATE())
                GROUP BY patient_id
            ) latest ON c.id = latest.max_id
        """)
        stats = cursor.fetchone()
        if not stats or not stats['total']: 
             stats = {'total': 0, 'normal': 0, 'warning': 0, 'bahaya': 0}
        else:
             stats = {k: (v if v else 0) for k, v in stats.items()}

        query = """
            SELECT p.id, p.nama, p.usia, c.tanggal_kunjungan, c.label_iugr_prediksi, c.skor_kepercayaan, c.usia_kehamilan_minggu
            FROM patients p
            JOIN checkups c ON p.id = c.patient_id
            WHERE c.id = (SELECT MAX(id) FROM checkups WHERE patient_id = p.id)
        """
        params = []

        if search:
            query += " AND (p.nama LIKE %s OR p.no_telepon LIKE %s)"
            params.extend([f"%{search}%", f"%{search}%"])
        
        if filter_status != "Semua":
            if filter_status == "Normal": query += " AND c.label_iugr_prediksi = 0"
            elif filter_status == "Perhatian": query += " AND c.label_iugr_prediksi = 1 AND c.skor_kepercayaan <= 0.65"
            elif filter_status == "Risiko Tinggi": query += " AND c.label_iugr_prediksi = 1 AND c.skor_kepercayaan > 0.65"

        count_query = f"SELECT COUNT(*) as count FROM ({query}) as subquery"
        cursor.execute(count_query, params)
        total_items = cursor.fetchone()['count']
        total_pages = (total_items + limit - 1) // limit

        query += " ORDER BY c.tanggal_kunjungan DESC LIMIT %s OFFSET %s"
        params.extend([limit, offset])
        cursor.execute(query, params)
        patients = cursor.fetchall()

        formatted_patients = []
        for p in patients:
            status = "Normal"
            color = "green"
            if p['label_iugr_prediksi'] == 1:
                if p['skor_kepercayaan'] > 0.65: status, color = "Risiko Tinggi", "red"
                else: status, color = "Perlu Perhatian", "orange"
            
            next_visit = p['tanggal_kunjungan'] + timedelta(weeks=2)
            
            avatar_char = p['nama'][0].upper() if p['nama'] else 'A'
            
            formatted_patients.append({
                "id": p['id'],
                "avatar": avatar_char,
                "name": p['nama'],
                "age": f"{p['usia']} tahun",
                "minggu": f"Minggu ke {p['usia_kehamilan_minggu']}",
                "status": status,
                "color": color,
                "kunjungan": p['tanggal_kunjungan'].strftime("%d/%m/%Y"),
                "selanjutnya": next_visit.strftime("%d/%m/%Y")
            })

        return {
            "stats": stats,
            "patients": formatted_patients,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_items
            }
        }
    except Exception as e:
        print("Error Data Pasien:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()


# --- API PASIEN URGENT (JOIN USERS UNTUK NAMA PUSKESMAS) ---
@app.get("/api/rs/urgent-patients")
def get_rs_urgent_patients():
    conn = get_db_connection(); cursor = conn.cursor(dictionary=True)
    try:
        query = """
            SELECT p.id, p.nama as name, c.usia_kehamilan_minggu as minggu, 
                   c.tanggal_kunjungan as tgl, c.tfu_cm, c.efw_gram, c.efw_centile, 
                   c.label_iugr_prediksi, c.skor_kepercayaan, c.status_analisis,
                   p.riwayat_komorbid, p.usia,
                   u.nama_faskes  -- Ambil Nama Puskesmas dari tabel users
            FROM checkups c
            JOIN patients p ON c.patient_id = p.id
            LEFT JOIN users u ON c.dokter_id = u.id -- Join dengan dokter pengirim
            WHERE c.label_iugr_prediksi = 1
            ORDER BY c.skor_kepercayaan DESC, c.tanggal_kunjungan DESC
            LIMIT 10
        """
        cursor.execute(query)
        patients = cursor.fetchall()
        result = []
        for p in patients:
            status = "Urgent" if p['skor_kepercayaan'] > 0.65 else "Warning"
            if p['status_analisis']: 
                if "Bahaya" in p['status_analisis']: status = "Urgent"
                elif "Waspada" in p['status_analisis']: status = "Warning"
            
            # Gunakan nama_faskes dari DB, jika null pakai default
            puskesmas = p['nama_faskes'] if p['nama_faskes'] else "Puskesmas Pengirim"
            
            diagnosa = "IUGR Terdeteksi" if status == "Urgent" else "Perlu Observasi"
            result.append({
                "id": p['id'], "name": p['name'], "minggu": str(p['minggu']), 
                "rs": puskesmas, 
                "tgl": p['tgl'].strftime("%Y-%m-%d %H:%M"), "status": status, "diagnosa": diagnosa,
                "usia": str(p['usia']), "tfu": f"{p['tfu_cm']} cm", "efw": str(p['efw_gram']), "efw_z": str(p['efw_centile']),
                "risiko": "Risiko Tinggi" if status == "Urgent" else "Sedang", "komorbid": p['riwayat_komorbid'] or "-", "chatHistory": [] 
            })
        return result
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))
    finally: cursor.close(); conn.close()


@app.post("/api/process-ai")
def process_ai(data: CheckupData):
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        print(f"\n--- 📥 Menerima Data: {data.nama_lengkap} ---")
        patient_id = get_or_create_patient(cursor, data)
        history_list = get_patient_history_list(cursor, patient_id)
        jumlah_kunjungan_db = len(history_list)
        
        warning_msg = None
        if data.kunjungan_ke > (jumlah_kunjungan_db + 1):
            warning_msg = f"⚠️ Peringatan: Data ini akan dicatat sebagai Kunjungan ke-{jumlah_kunjungan_db + 1}."

        delta_umur = 0.0; tfu_slope = 0.5; efw_slope = 150.0; efw_delta = 0.0; status_kenaikan_bb = 1 
        if jumlah_kunjungan_db > 0:
            cursor.execute("SELECT usia_kehamilan_minggu, tfu_cm, efw_gram, berat_badan_kg FROM checkups WHERE patient_id = %s ORDER BY id DESC LIMIT 1", (patient_id,))
            prev_data = cursor.fetchone()
            if prev_data:
                prev_usia, prev_tfu, prev_efw, prev_bb = prev_data
                delta_umur = float(data.usia_kehamilan - prev_usia)
                if delta_umur > 0:
                    tfu_slope = (data.tfu - prev_tfu) / delta_umur
                    efw_delta = data.efw - prev_efw
                    efw_slope = efw_delta / delta_umur
                    bb_diff = data.berat_badan - prev_bb
                    if bb_diff < 0.3: status_kenaikan_bb = 0
                    elif bb_diff > 2.5: status_kenaikan_bb = 2

        tfu_standar = float(data.usia_kehamilan) * 0.95
        if data.usia_kehamilan > 20: tfu_standar = float(data.usia_kehamilan)
        tfu_deviasi = 1 if abs(data.tfu - tfu_standar) > 3.0 else 0

        r = (data.riwayat_penyakit or "").lower()
        hipertensi = 1 if "hipertensi" in r else 0; diabetes = 1 if "diabetes" in r else 0; preekalmpsi = 1 if "preekalmpsi" in r else 0
        resiko_tinggi_aktif = 1 if (hipertensi or diabetes or preekalmpsi or data.usia > 35) else 0

        efw_standar_kasar = (data.usia_kehamilan - 10) * 120
        if efw_standar_kasar <= 0: efw_standar_kasar = 500
        efw_ratio = data.efw / efw_standar_kasar
        efw_centile = 50.0
        if efw_ratio < 0.85: efw_centile = 5.0 
        elif efw_ratio < 0.95: efw_centile = 20.0 
        
        afi_binary = 1 if (data.afi < 5 or data.afi > 25) else 0 
        bb_ohe = [0, 0]
        if status_kenaikan_bb == 0: bb_ohe = [1, 0]
        elif status_kenaikan_bb == 1: bb_ohe = [0, 1]

        input_features = []
        input_features.append(float(delta_umur)); input_features.append(float(tfu_standar)); input_features.extend(get_ohe(tfu_deviasi)); input_features.append(4.0); input_features.append(float(tfu_slope)); input_features.extend(get_ohe(0)); input_features.extend(get_ohe(0)); input_features.extend(get_ohe(0)); input_features.extend(get_ohe(0)); input_features.extend(get_ohe(0)); input_features.extend(get_ohe(0)); input_features.extend(get_ohe(diabetes)); input_features.extend(get_ohe(preekalmpsi)); input_features.extend(get_ohe(hipertensi)); input_features.append(float(resiko_tinggi_aktif)); input_features.extend(bb_ohe); input_features.append(1.0); input_features.append(float(data.usia)); input_features.append(float(efw_delta)); input_features.append(float(efw_slope)); input_features.append(float(efw_centile)); input_features.extend(get_ohe(afi_binary))

        risk_score = 0; status_teks = "Normal"
        if model:
            prob = model.predict_proba([input_features])[0]
            risk_score = prob[1] 
            print(f"🤖 Skor AI: {risk_score:.5f}")
        
        is_clinical_danger = (resiko_tinggi_aktif == 1 or tfu_deviasi == 1) and (efw_centile <= 10)
        if is_clinical_danger and risk_score < 0.6: risk_score = 0.95

        label_db = 0
        if risk_score > 0.65: label_db = 1; status_teks = "Bahaya (Risiko Tinggi)"
        elif risk_score > 0.35: label_db = 1; status_teks = "Waspada (Perlu Perhatian)"
        else: label_db = 0; status_teks = "Normal"

        # UPDATE SQL: Tambahkan 'keluhan'
        sql = """
            INSERT INTO checkups (
                patient_id, dokter_id, usia_kehamilan_minggu, berat_badan_kg, tfu_cm, efw_gram, 
                ac_mm, hc_mm, fl_mm, afi_cm, keluhan, 
                delta_umur_kehamilan, tfu_slope, efw_slope, efw_centile, 
                label_iugr_prediksi, skor_kepercayaan, status_analisis, catatan_dokter
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        val = (
            patient_id, data.dokter_id, data.usia_kehamilan, data.berat_badan, data.tfu, data.efw, 
            data.ac, data.hc, data.fl, data.afi, data.keluhan, # <-- Keluhan masuk sini
            delta_umur, tfu_slope, efw_slope, efw_centile, 
            label_db, float(risk_score), status_teks, data.catatan
        )
        cursor.execute(sql, val)
        conn.commit()

        chart_labels = []; chart_tfu_pasien = []; chart_tfu_standar = []
        for idx, row in enumerate(history_list):
            chart_labels.append(f"Kunjungan {idx + 1}"); chart_tfu_pasien.append(row[1])
            std = row[0] * 0.95 if row[0] <= 20 else float(row[0]); chart_tfu_standar.append(std)
        chart_labels.append(f"Kunjungan {jumlah_kunjungan_db + 1}"); chart_tfu_pasien.append(data.tfu); chart_tfu_standar.append(tfu_standar)

        return {
            "status": "success",
            "patient_name": data.nama_lengkap,
            "ai_result": status_teks,
            "risk_score": round(risk_score * 100, 1),
            "warning_msg": warning_msg,
            "chart_data": {"labels": chart_labels, "tfu_pasien": chart_tfu_pasien, "tfu_standar": chart_tfu_standar}
        }

    except Exception as e:
        conn.rollback()
        print("Error AI:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()



@app.post("/api/schedule")
def create_schedule(data: ScheduleData):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id FROM patients WHERE nama = %s", (data.nama_lengkap,))
        patient = cursor.fetchone()
        if not patient: raise HTTPException(status_code=404, detail="Pasien tidak ditemukan")
        
        sql = "INSERT INTO schedules (patient_id, tanggal_jadwal, keterangan) VALUES (%s, %s, %s)"
        cursor.execute(sql, (patient[0], data.tanggal, data.keterangan))
        conn.commit()
        return {"status": "success", "message": "Jadwal berhasil disimpan"}
    except Exception as e:
        conn.rollback()
        print("Error Schedule:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()





# --- TELEHEALTH API ---
@app.get("/api/doctors/spog")
def get_spog_doctors():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT id, nama_lengkap as name, nama_faskes as hospital FROM users WHERE role = 'spog'")
        doctors = cursor.fetchall()
        for d in doctors: d['status'] = 'Online'
        return doctors
    finally: cursor.close(); conn.close()

@app.get("/api/patient/latest-urgent")
def get_latest_urgent_patient():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = """
            SELECT p.id, p.nama as name, c.usia_kehamilan_minggu as minggu, 
                   c.tanggal_kunjungan as tgl, c.tfu_cm, c.efw_gram, c.skor_kepercayaan,
                   p.riwayat_komorbid, p.usia
            FROM checkups c
            JOIN patients p ON c.patient_id = p.id
            WHERE c.label_iugr_prediksi = 1
            ORDER BY c.id DESC
            LIMIT 1
        """
        cursor.execute(query)
        patient = cursor.fetchone()
        
        if patient:
            return {
                "id": patient['id'],
                "name": patient['name'],
                "minggu": str(patient['minggu']),
                "rs": "Puskesmas Beji", 
                "tgl": patient['tgl'].strftime("%Y-%m-%d %H:%M"),
                "status": "Urgent",
                "diagnosa": "IUGR Terdeteksi",
                "usia": str(patient['usia']),
                "tfu": f"{patient['tfu_cm']} cm",
                "efw": "Rendah" if patient['efw_gram'] < 1500 else "Sedang", 
                "risiko": "Risiko Tinggi",
                "komorbid": patient['riwayat_komorbid'] or "Tidak ada",
                "chatHistory": [] 
            }
        return None 
    finally: cursor.close(); conn.close()

@app.get("/api/consultations/{patient_id}")
def get_consultations(patient_id: int):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM schedules WHERE patient_id = %s ORDER BY id DESC", (patient_id,))
        schedules = cursor.fetchall()
        
        history = []
        for s in schedules:
            history.append({
                "sender": "system", 
                "text": f"Dijadwalkan: {s['keterangan']} pada {s['tanggal_jadwal']}",
                "time": str(s['created_at'])
            })
        return history
    finally: cursor.close(); conn.close()




# GANTI FUNGSI INI DI backend/main.py

@app.get("/api/patient-detail/{patient_id}")
def get_patient_detail(patient_id: int):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Ambil Data Pasien & Checkup Terakhir
        query = """
            SELECT 
                p.nama as nama_lengkap, p.usia, p.no_telepon, p.riwayat_komorbid,
                c.usia_kehamilan_minggu, 
                c.berat_badan_kg, c.tfu_cm, 
                c.efw_gram, c.ac_mm, c.hc_mm, c.fl_mm, c.afi_cm,
                c.keluhan, c.catatan_dokter,
                c.label_iugr_prediksi, c.skor_kepercayaan, c.status_analisis,
                c.tanggal_kunjungan,
                c.delta_umur_kehamilan, c.tfu_slope, c.efw_slope
            FROM patients p
            JOIN checkups c ON p.id = c.patient_id
            WHERE p.id = %s
            ORDER BY c.id DESC
            LIMIT 1
        """
        cursor.execute(query, (patient_id,))
        data = cursor.fetchone()

        if not data:
            raise HTTPException(status_code=404, detail="Data pasien tidak ditemukan")
        
        # 2. Hitung Kunjungan Ke (Manual)
        cursor.execute("SELECT COUNT(*) as total FROM checkups WHERE patient_id = %s", (patient_id,))
        data['kunjungan_ke'] = cursor.fetchone()['total']
        
        # 3. Format Tanggal
        if data['tanggal_kunjungan']:
            data['tanggal_kunjungan'] = data['tanggal_kunjungan'].strftime("%d %B %Y")

        # 4. Tentukan Warna & Status (Untuk mempermudah Frontend)
        # Logic: Merah (Bahaya), Oranye (Waspada), Hijau (Normal)
        color_code = "green"
        status_text = "Normal"
        
        # Cek dari database dulu
        db_status = data.get('status_analisis', "")
        if db_status:
            if "Bahaya" in db_status: 
                color_code = "red"
                status_text = "Risiko Tinggi"
            elif "Waspada" in db_status: 
                color_code = "orange"
                status_text = "Perlu Perhatian"
        # Fallback jika status_analisis kosong
        elif data['label_iugr_prediksi'] == 1:
             if data['skor_kepercayaan'] > 0.65:
                 color_code = "red"
                 status_text = "Risiko Tinggi"
             else:
                 color_code = "orange"
                 status_text = "Perlu Perhatian"

        data['color_code'] = color_code
        data['status_text'] = status_text

        return data

    except HTTPException as http_ex:
        raise http_ex
    except Exception as e:
        print("Error Detail:", e)
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()





if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)