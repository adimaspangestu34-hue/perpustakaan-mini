// ===== Bantuan =====
const KEY = 'perpus-mini';
const KATEGORI = ['Novel','Pelajaran','Komik','Sejarah','Sains'];
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`); // cegah HTML disisipkan
const tgl = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); }; // YYYY-MM-DD
const fmt = s => new Date(s + 'T00:00').toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'});

// ===== Data awal =====
function dataAwal() {
  const buku = [
    ['Laskar Pelangi','Andrea Hirata','Novel',2005,4],
    ['Bumi Manusia','Pramoedya Ananta Toer','Novel',1980,2],
    ['Negeri 5 Menara','A. Fuadi','Novel',2009,3],
    ['Matematika Kelas X','Tim Kemendikbudristek','Pelajaran',2021,10],
    ['Bahasa Indonesia Kelas XI','Tim Kemendikbudristek','Pelajaran',2021,8],
    ['Garudayana','Is Yuniarto','Komik',2009,3],
    ['Sejarah Indonesia Modern','M.C. Ricklefs','Sejarah',2008,1],
    ['Fisika SMA Kelas X','Marthen Kanginan','Sains',2016,5]
  ].map(([judul,penulis,kategori,tahun,stok], i) => ({id:i+1,judul,penulis,kategori,tahun,stok}));
  const anggota = [['Alya Putri','XI RPL 1'],['Bagas Pratama','X TKJ 2'],['Citra Lestari','XII AKL 1'],['Dimas Saputra','XI DKV 2'],['Eka Ramadhani','X RPL 2']]
    .map(([nama,kelas], i) => ({id:i+1, nama, kelas, nomor:`AG-00${i+1}`}));
  // Nama & judul disimpan di riwayat, jadi tetap terbaca walau datanya dihapus
  const pinjam = (id,a,b,p,k,kembali) => ({id, anggotaId:a, bukuId:b, nama:anggota[a-1].nama, judul:buku[b-1].judul, pinjam:tgl(p), kembali:tgl(k), dikembalikan:kembali});
  return {buku, anggota, pinjam:[pinjam(1,1,1,-2,5,false), pinjam(2,2,7,-14,-7,false), pinjam(3,3,2,-10,-3,true)], next:100};
}

// ===== LocalStorage =====
let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch {}
db = db || dataAwal();
const simpan = () => localStorage.setItem(KEY, JSON.stringify(db));
simpan();

