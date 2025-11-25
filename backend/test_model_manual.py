import pickle
import warnings
import numpy as np
import Orange # Wajib import ini

# Matikan warning
warnings.filterwarnings("ignore")

def test_prediction():
    print("--- 🔍 MEMULAI PENGUJIAN MODEL .PKCLS (FIXED) ---")
    
    # 1. Load Model
    try:
        with open("hybrid_model.pkcls", "rb") as f:
            model = pickle.load(f)
        print("✅ Model berhasil dimuat!")
    except Exception as e:
        print(f"❌ Gagal memuat model: {e}")
        return

    # 2. Siapkan Data Uji (22 Kolom)
    # Data Pasien IUGR dari Excel (Baris ke-4)
    data_bahaya_dari_excel = [
        37,    # Umur
        2,     # Paritas
        0,     # Status Kenaikan BB
        0,     # Resiko Tinggi Aktif
        0,     # Hipertensi
        0,     # Preekalmpsi
        0,     # Diabetes
        0,     # Jantung
        0,     # ISK
        0,     # Infeksi lain
        0,     # Operasi
        0,     # Autoimun
        0,     # Nutrisi
        1.9,   # Delta Umur Kehamilan
        34.5,  # TFU Standar
        0,     # TFU Deviasi
        0.22,  # Delta antar Kunjungan
        0.23,  # TFU Slope (Rendah!)
        23.5,  # EFW Delta
        24.74, # EFW Slope (Rendah!)
        0,     # EFW Centile (Sangat Rendah -> Bahaya)
        0      # AFI
    ]

    print(f"\n📊 Input Data Mentah (22 Fitur): {data_bahaya_dari_excel}")

    try:
        # --- BAGIAN PERBAIKAN UTAMA DI SINI ---
        
        # 1. Bungkus data ke dalam bentuk numpy array 2D
        data_numpy = np.array([data_bahaya_dari_excel])
        
        # 2. Konversi ke Orange Table menggunakan Domain Model
        # Langkah ini otomatis mengubah 22 fitur -> 34 fitur (One-Hot Encoding)
        input_table = Orange.data.Table(model.domain, data_numpy)
        
        # 3. Lakukan Prediksi menggunakan metode Orange
        # model(data, 0) -> Mengembalikan Kelas (0 atau 1)
        # model(data, 1) -> Mengembalikan Probabilitas
        
        pred_class = model(input_table, 0)[0] # Hasil kelas (float)
        probs = model(input_table, 1)[0]      # Array probabilitas [prob_0, prob_1]

        # Ambil probabilitas kelas '1' (Bahaya/IUGR)
        # Orange mengurutkan kelas berdasarkan abjad/value. Biasanya index 1 adalah kelas positif.
        risk_score = probs[1] 

        print("\n--- 🏁 HASIL PREDIKSI ORANGE ---")
        print(f"Probabilitas Normal (0) : {probs[0]:.4f}")
        print(f"Probabilitas Bahaya (1) : {probs[1]:.4f} ({risk_score*100:.1f}%)")
        print(f"Prediksi Kelas          : {pred_class}")

        if risk_score > 0.5:
            print("\n✅ KESIMPULAN: Model mendeteksi BAHAYA! (Berfungsi)")
        else:
            print("\n⚠️ KESIMPULAN: Model memprediksi Normal.")

    except Exception as e:
        print(f"\n❌ Error saat prediksi: {e}")
        print("Pastikan urutan data input sama persis dengan urutan di Orange (Select Columns).")

if __name__ == "__main__":
    test_prediction()