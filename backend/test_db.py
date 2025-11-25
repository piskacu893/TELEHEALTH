import mysql.connector

config = {
    'host': '127.0.0.1',
    'user': 'root',
    'password': '',
    'database': 'vitascan_db',
    'port': 8111 # Sesuaikan dengan XAMPP Anda
}

print(f"Mencoba menghubungkan ke {config['host']}:{config['port']}...")

try:
    conn = mysql.connector.connect(**config)
    if conn.is_connected():
        print("✅ BERHASIL! Koneksi ke database sukses.")
        print(f"Versi Server: {conn.get_server_info()}")
        conn.close()
except Exception as e:
    print("❌ GAGAL!")
    print(f"Error: {e}")