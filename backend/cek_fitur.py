import pickle
import Orange

# Load model
with open("hybrid_model.pkcls", "rb") as f:
    model = pickle.load(f)

print(f"⚠️ MODEL MEMINTA {len(model.domain.attributes)} INPUT.")
print("\n--- DAFTAR URUTAN WAJIB ---")
for i, attr in enumerate(model.domain.attributes):
    print(f"{i+1}. {attr.name}")