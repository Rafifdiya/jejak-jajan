"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Check, Plus, UserRound, X } from "lucide-react";
import { bukaLoginAkun } from "@/components/LoginDialog";
import { EVENT_AKUN, MAKS_AKUN, bacaAkun, hapusAkun, type AkunTersimpan } from "@/lib/akun-tersimpan";

/** Tombol "Ganti akun" di Profil saya: daftar maks. 5 akun di perangkat ini + Tambah akun. */
export function GantiAkun({ idAktif }: { idAktif: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [akun, setAkun] = useState<AkunTersimpan[]>([]);

  useEffect(() => {
    const muat = () => setAkun(bacaAkun());
    muat();
    window.addEventListener(EVENT_AKUN, muat);
    return () => window.removeEventListener(EVENT_AKUN, muat);
  }, []);

  // Akun aktif di atas, sisanya urut terakhir dipakai
  const urut = [...akun].sort((a, b) => Number(b.id === idAktif) - Number(a.id === idAktif) || b.dipakai - a.dipakai);
  const penuh = akun.length >= MAKS_AKUN;

  function pilih(a: AkunTersimpan) {
    dialog.current?.close();
    bukaLoginAkun(a.email);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex h-fit items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm hover:border-brand"
      >
        <ArrowLeftRight size={14} aria-hidden /> Ganti akun
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="judul-ganti-akun"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-5 text-base text-ink backdrop:bg-black/40"
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="judul-ganti-akun" className="font-display text-2xl font-semibold">Ganti akun</h2>
              <p className="text-sm text-ink-2">Akun yang pernah masuk di perangkat ini ({akun.length}/{MAKS_AKUN}).</p>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Tutup" className="rounded-full p-1.5 text-ink-2 hover:bg-danger/15 hover:text-danger">
              <X size={18} aria-hidden />
            </button>
          </div>

          <ul className="space-y-2">
            {urut.map((a) => {
              const aktif = a.id === idAktif;
              return (
                <li key={a.id} className={`flex items-center gap-3 rounded-lg border p-2.5 ${aktif ? "border-brand bg-subtle" : "border-line"}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-white">
                    {/* eslint-disable-next-line @next/next/no-img-element -- foto kecil dari daftar lokal */}
                    {a.avatar ? <img src={a.avatar} alt="" className="h-full w-full object-cover" /> : <UserRound size={20} aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{a.username ? `@${a.username}` : "Tanpa username"}</span>
                    <span className="block truncate text-xs text-ink-2">{a.email}</span>
                  </span>
                  {aktif ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-accent"><Check size={14} aria-hidden /> Aktif</span>
                  ) : (
                    <>
                      <button type="button" onClick={() => pilih(a)} className="rounded-full bg-brand px-3 py-1 text-sm font-semibold text-white hover:bg-brand-hover">
                        Masuk
                      </button>
                      <button
                        type="button"
                        onClick={() => confirm(`Hapus ${a.username ? "@" + a.username : a.email} dari daftar perangkat ini?`) && hapusAkun(a.id)}
                        aria-label={`Hapus ${a.email} dari daftar`}
                        className="rounded-full p-1 text-ink-2 hover:bg-danger/15 hover:text-danger"
                      >
                        <X size={16} aria-hidden />
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>

          {penuh ? (
            <p className="rounded-md bg-subtle p-2.5 text-center text-sm text-ink-2">Maksimal {MAKS_AKUN} akun. Hapus salah satu (✕) untuk menambah akun lain.</p>
          ) : (
            <button
              type="button"
              onClick={() => {
                dialog.current?.close();
                bukaLoginAkun();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-dashed border-line py-2.5 font-semibold hover:border-brand hover:text-brand"
            >
              <Plus size={16} aria-hidden /> Tambah akun
            </button>
          )}
          <p className="text-xs text-ink-2">
            Demi keamanan, password tidak disimpan oleh Jejak Jajan. Simpan password lewat browser (Chrome/Edge) agar terisi otomatis.
          </p>
        </div>
      </dialog>
    </>
  );
}
