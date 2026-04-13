# App Pencatatan Piutang Backend

Backend API untuk manajemen piutang (accounts receivable) berbasis kartu cicilan menggunakan AdonisJS dan PostgreSQL. App ini dibuat sebagai test prasyarat interview.

Fitur utama:
- Manajemen client
- Pencatatan transaksi
- Perhitungan piutang otomatis
- Pembuatan rencana cicilan (receivable plan)
- Generate kartu piutang
- Pembayaran per kartu piutang

## Tech Stack

- Node: v24.14.0
- AdonisJS: 7.3.0
- PostgreSQL: 18.3

## Installation

```bash
git clone <repo>
cd <project>
npm install
cp .env.example .env
node ace migration:run
```

## Documentation
Business Proces and ERD:
https://drive.google.com/file/d/1i5nzqR4VSpVLPN333sNjSXGtq-aK6Hn9/view?usp=sharing