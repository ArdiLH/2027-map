# Panduan Konfigurasi Custom SMTP (Supabase Auth)

Secara bawaan, layanan email Supabase gratis memiliki batas pengiriman yang sangat ketat (sekitar 2 email/jam) dan hanya untuk pengujian. Agar fitur **Daftar (Konfirmasi Email)** dan **Lupa Kata Sandi** berjalan lancar tanpa batas bawaan Supabase, aktifkan **Custom SMTP** di Dashboard Supabase.

## Langkah Pengaturan

1. Buka **Supabase Dashboard** proyek Anda → **Project Settings** → **Authentication** → **SMTP Settings**.
2. Aktifkan **Enable Custom SMTP**.
3. Masukkan kredensial provider SMTP pilihan Anda (direkomendasikan **Resend**, **Brevo**, atau **Gmail App Password**):

### Opsi A: Resend (Gratis 3.000 email/bulan)
- **Sender email**: `noreply@domainanda.com` (atau alamat terverifikasi di Resend)
- **Sender name**: `2027 Life Map`
- **Host**: `smtp.resend.com`
- **Port**: `465`
- **Username**: `resend`
- **Password**: `re_xxxxxxxxx` (API Key Resend Anda)

### Opsi B: Brevo (Gratis 300 email/hari)
- **Host**: `smtp-relay.brevo.com`
- **Port**: `587`
- **Username**: Email login Brevo Anda
- **Password**: SMTP Key dari menu *SMTP & API* di Brevo

### Opsi C: Gmail (App Password)
- **Host**: `smtp.gmail.com`
- **Port**: `465`
- **Username**: Alamat Gmail Anda
- **Password**: *App Password* 16 karakter dari Google Account Security

4. Pastikan **Redirect URLs** di **Authentication → URL Configuration** sudah mencakup URL aplikasi Anda:
   - `https://ardilh.github.io/2027-map/`
   - `http://localhost:5173/2027-map/` (untuk pengembangan lokal)
