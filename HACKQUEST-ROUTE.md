# HackQuest Route — BNB Privacy Hackathon (AnomaPay $10,000)

Riset publik 27 Des 2026 ~20:19 WIB. Subagent generik: TIDAK login / tidak operasikan browser live.
Halaman HackQuest JS-heavy — fetch teks publik hanya mengembalikan ringkasan (30 baris), jadi
field form persis + counter peserta HARUS diverifikasi parent agent di browser live saat Register.
Label: [VERIFIED] = sumber resmi/publik langsung, [GENERIC] = pola resmi HackQuest dari hackathon lain,
[VERIFY LIVE] = belum bisa dipastikan dari publik.

## Fakta inti [VERIFIED]

- URL: https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon
- Online, 15 Des 2026 12:00 UTC – **15 Jan 2027 23:59 UTC = Sabtu 16 Jan 2027 06:59 WIB**. Judging selesai 22 Jan 2027 23:59 UTC.
- Total $65,000, 9 track. AnomaPay "Onchain Privacy Made Easy" $10,000: pakai AnomaPay / Anoma App SDK
  bikin privasi onchain lebih mudah dipakai/dipahami. Technical, LLM-assisted, dan non-code diterima.
  Contoh resmi Anoma: payment experiences (gifting, split bills, recurring, social), mini-apps shielded,
  tools payout privat bisnis/creator/community, AI agent/bot private payment, alternative frontend /
  Telegram mini-app / onboarding sederhana, educational tools.
- Setiap submission wajib 4 link: (1) project codebase, (2) app website, (3) X post introducing product,
  (4) video pitch — plus syarat spesifik track terpilih.
- Support: BNB Hack Telegram group (link dari blog BNB Chain).

Sumber: blog resmi BNB Chain
https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes
dan halaman HackQuest di atas.

## 1. Cara daftar HackQuest [VERIFIED dari guide resmi HackQuest]

Sign up options: **Google, GitHub, email, OCID, atau crypto wallet (MetaMask)**.
Guide hackathon HackQuest: klik "Register" di halaman hackathon → kalau belum punya akun muncul prompt
register Google/GitHub/email/wallet → login kalau sudah punya.

Rekomendasi route untuk Faisal (urutan):
1. **GitHub OAuth** (akun github.com/faisalridhomp) — identitas sama dengan codebase, tanpa password baru.
   Titik Faisal: consent OAuth / 2FA GitHub kalau muncul; password GitHub tidak boleh diketik agent.
2. Email + password baru — password HARUS diset Faisal sendiri lewat secure capture card, agent tidak
   mengarang/menyimpan password. Verifikasi email mungkin perlu kode dari inbox (Proton bisa dibuka agent-side;
   Gmail utama faisalridhomp@gmail.com TIDAK boleh diminta passwordnya — Faisal yang cek sendiri).
3. Hindari wallet-signup: baw tidak bisa personal_sign / connect browser; wallet lama
   0x6c9449...fff7 jangan dipercaya dana. Wallet hanya di-connect belakangan kalau form minta payout wallet,
   dan pilihan alamat payout = keputusan Faisal.

## 2. Akun Faisal yang sudah ada?

- Memory search "HackQuest": TIDAK ada akun. Satu-satunya catatan: 27 Des 2026 20:13 WIB hackathon ini
  dilaporkan, menunggu kata Faisal (sekarang sudah "gas semua").
- Secure Vault: `credentials.list(domain=hackquest.io)` = **kosong** (metadata saja, tidak ada kredensial dibaca).
- File lokal relevan (folder entry, MEMORY, memory/topics): tidak ada referensi hackquest.
- Kesimpulan: anggap **belum punya akun** — parent buat akun baru via route di atas. Kalau saat signup
  muncul "email/GitHub already registered", berhenti dan lapor, jangan reset password tanpa kata Faisal.

## 3. Form registrasi + submit — field yang disiapkan

### Registrasi hackathon [GENERIC — pola guide resmi HackQuest, VERIFY LIVE untuk event ini]
Klik "Register" → isi: nama, email, Telegram (atau WeChat) → pilih submission type: **solo** atau
form/join team (solo = pilihan kita) → klik "Register" → event muncul di tab "Participated Hackathon".

### Submit project [GENERIC + 4 link VERIFIED]
Dari tab "Participated Hackathon" → "Start Submission":
- Project name
- Location (negara/kota)
- **Track selection: AnomaPay — Onchain Privacy Made Easy**
- One-liner introduction
- Deskripsi detail project (halaman project publik menampilkan teks panjang: problem, solution,
  how it works, tech stack, honest scope, why it fits track — siapkan semua itu)
- Pitch video link [VERIFIED wajib]
- Demo / app website link [VERIFIED wajib]
- GitHub codebase link [VERIFIED wajib]
- X post link [VERIFIED wajib untuk event ini]
- Connect wallet (Rainbow/wallet lain) — [GENERIC] langkah ini ada di guide HackQuest;
  apakah wajib untuk payout di event ini [VERIFY LIVE]. Siapkan alamat BSC payout pilihan Faisal,
  tapi jangan connect/sign apa pun tanpa konfirmasi alamatnya.
- Kemungkinan field tambahan yang terlihat di project page publik: logo/banner, tech stack tags,
  team members, fundraising status [VERIFY LIVE — siapkan logo + tech stack dari builder].

Data yang harus siap SEBELUM parent buka form (dari builder entry):
nama project final, one-liner, deskripsi lengkap (problem/solution/how/tech/scope/track-fit),
4 link publik yang sudah live & bisa dibuka tanpa login, logo, tech stack, lokasi (Indonesia),
nama + email + Telegram Faisal, alamat wallet payout (keputusan Faisal).

## 4. Edit setelah submit? [GENERIC]

Ya — guide resmi HackQuest: submission bisa diedit **sebelum deadline**, lalu save + resubmit.
Juga ada withdraw (data tersimpan, bisa re-register) dan permanent delete.
Implikasi: submit awal dengan 4 link yang sudah live itu aman, lalu perbaiki sampai 15 Jan 23:59 UTC.
[VERIFY LIVE] pastikan tombol Edit muncul di submission event ini setelah submit pertama, dan screenshot
konfirmasinya. Jangan andalkan edit di jam terakhir.

## 5. Peserta / submission AnomaPay

- [VERIFIED, lama] BSCN: >77 builders sudah signup saat mereka cek halaman event di awal event
  (sekitar 16 Des 2026) — itu total semua track, bukan AnomaPay saja.
  https://bsc.news/news/bnb-chain-privacy-hackathon-65000-prizes
- [VERIFIED] Submission AnomaPay sudah publik dan terindeks per 27 Des, contoh: ShieldVault BNB v3.0,
  PrivatePay Guard (https://www.hackquest.io/projects/PrivatePay-Guard), ShieldSplit (GitHub).
  Jadi track tidak kosong; kualitas lawan nyata (SDK integration, NIZK, dsb).
- Jumlah persis peserta/submission per track TIDAK terlihat dari fetch publik (JS). [VERIFY LIVE]
  parent baca counter di halaman hackathon + tab submissions/projects, filter AnomaPay, catat angkanya
  sebelum submit dan seminggu sebelum deadline.

## 6. Eligibility [VERIFIED sebatas publikasi resmi]

- Online, terbuka untuk builders/developers/innovators; AnomaPay eksplisit menerima technical,
  LLM-assisted, non-code.
- Tidak ada batas negara, umur, gelar, atau institusi yang tercantum di pengumuman resmi BNB Chain
  maupun ringkasan halaman HackQuest. Indonesia tidak terhalang apa pun yang publik.
- Solo vs tim: pola HackQuest menyediakan solo dan team [GENERIC]; tidak ada ukuran tim wajib yang
  tercantum untuk event ini. Solo aman.
- Entry fee: tidak ada yang tercantum (gratis) [VERIFY LIVE kalau form menampilkan fee apa pun — STOP,
  jangan bayar, lapor Faisal dulu sesuai aturan free-only].
- Catatan prize: ada laporan publik bahwa prize bisa berubah kalau entry yang memenuhi standar terlalu
  sedikit, dan track lain (Zama) bayar dalam cUSDT — untuk AnomaPay bentuk payout [VERIFY LIVE di brief track].

## Langkah klik demi klik untuk parent agent (browser live)

1. Buka https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon — screenshot: counter peserta,
   brief track AnomaPay lengkap (judging criteria, payout form, syarat tambahan), tombol Register.
2. Klik Register / Sign up → pilih **GitHub** → OAuth consent (Faisal kalau 2FA/password diminta).
   Kalau GitHub route gagal, fallback email — password via secure card dari Faisal, bukan karangan agent.
3. Lengkapi profil seperlunya (nama Faisal Ridho, email, Telegram https://t.me/ichalgigs, link GitHub/X @0xfrrr).
4. Register ke hackathon: isi nama/email/Telegram, submission type **Solo**, submit. Verifikasi event
   muncul di "Participated Hackathon".
5. Tunggu 4 link dari builder live semua (codebase publik, app website, X post, video pitch) +
   teks deskripsi final. Cek tiap link tanpa login.
6. "Start Submission" → isi semua field di §3, track = AnomaPay, connect wallet HANYA alamat payout
   yang Faisal setujui; tolak sign transaksi apa pun (connect ≠ approve transfer).
7. Review → Submit → screenshot konfirmasi + URL project page. Cek tombol Edit tersedia.
8. Lapor Faisal: URL submission, track, counter peserta AnomaPay saat itu, dan bahwa edit terbuka
   sampai 15 Jan 2027 23:59 UTC (16 Jan 06:59 WIB).
9. Perbaikan berikutnya: edit + resubmit sebelum deadline, jangan submit ulang sebagai project baru
   (hindari duplikat).

## Titik yang butuh Faisal sendiri

- OAuth/password/2FA GitHub atau Google, atau set password baru via secure card (email route).
- Kode verifikasi email kalau inbox-nya Gmail utama.
- Pilihan alamat wallet payout + signature connect wallet kalau diminta.
- X post introducing product dari akunnya (@0xfrrr) — teks disiapkan agent, posting sesuai aturan X Faisal.
- Keputusan apa pun soal fee (harusnya tidak ada) — stop dan tanya.
