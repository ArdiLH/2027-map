# 2027 LIFE MAP
Aplikasi perencana pribadi (React + Vite + TypeScript + Tailwind + Lucide + date-fns + React Router). Data tersimpan di LocalStorage.

## Menjalankan
```
npm install
npm run dev      # pengembangan
npm run build    # build produksi (type-check + bundle)
```
## Perhitungan
- Progres tujuan = langkah selesai / total langkah.
- Progres tahunan = rata-rata progres semua tujuan.
- Streak = hari berurutan yang dicentang, dihitung mundur dari hari ini (atau kemarin bila hari ini belum dicentang).
- Konsistensi = check-in 7 hari terakhir / (jumlah kebiasaan x 7).
Habit dicentang per tanggal pada daftar unik, sehingga tidak ada duplikat.
## Supabase nanti
Semua akses data lewat `src/store.tsx` (`useApp`); ganti fungsi `load`/`put` dengan klien Supabase.
## Belum ada
Dark mode, notifikasi/Web Push, profil, upload foto, grafik Recharts, jurnal berkalender, sidebar collapse.
