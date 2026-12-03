/**
 * Daftar akun yang pernah masuk di browser ini (untuk "Ganti akun").
 * Disimpan per perangkat/browser, jadi semua akun di daftar saling terhubung:
 * pindah ke akun mana pun, daftar yang sama tetap tampil.
 * HANYA id, email, username, foto. Password TIDAK pernah disimpan di sini
 * (pakai fitur simpan password bawaan browser).
 */
export type AkunTersimpan = { id: string; email: string; username: string | null; avatar: string | null; dipakai: number };

export const MAKS_AKUN = 5;
export const EVENT_AKUN = "jj:akun-tersimpan";
const KUNCI = "jj:akun-tersimpan";

export function bacaAkun(): AkunTersimpan[] {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI) ?? "[]");
    return Array.isArray(data) ? (data as AkunTersimpan[]).filter((a) => a?.id && a?.email) : [];
  } catch {
    return [];
  }
}

function tulis(list: AkunTersimpan[]) {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(list));
  } catch {
    // penyimpanan diblokir (mode privat): fitur ganti akun tidak tersedia
  }
  window.dispatchEvent(new Event(EVENT_AKUN));
}

/** Catat akun yang sedang masuk. Bila sudah 5 akun, akun yang paling lama tidak dipakai dilepas. */
export function catatAkun(akun: Omit<AkunTersimpan, "dipakai">) {
  const lain = bacaAkun().filter((a) => a.id !== akun.id);
  const baru = [{ ...akun, dipakai: Date.now() }, ...lain.sort((a, b) => b.dipakai - a.dipakai)].slice(0, MAKS_AKUN);
  tulis(baru);
}

export function hapusAkun(id: string) {
  tulis(bacaAkun().filter((a) => a.id !== id));
}
