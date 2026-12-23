// ===== Status & potongan tampilan =====
const aktif = () => db.pinjam.filter(p => !p.dikembalikan);
const status = p => p.dikembalikan ? 'Dikembalikan' : p.kembali < tgl() ? 'Terlambat' : 'Dipinjam';
const badge = s => `<span class="badge ${s}">${s}</span>`;
const hue = id => (id * 67) % 360;
const tombol = (aksi, teks, id = '', cls = '') => `<button class="${cls}" data-aksi="${aksi}" data-id="${id}">${teks}</button>`;

function tabel(kolom, baris) {
  if (!baris.length) return '<div class="table empty">Belum ada data.</div>';
  return `<div class="table"><table><thead><tr>${kolom.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>
  ${baris.map(r => `<tr>${r.map((v,i) => `<td data-label="${kolom[i]}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const tabelPinjam = list => tabel(['Peminjam','Buku','Tgl pinjam','Tgl kembali','Status','Aksi'],
  list.map(p => [esc(p.nama), esc(p.judul), fmt(p.pinjam), fmt(p.kembali), badge(status(p)),
    p.dikembalikan ? '-' : tombol('kembali','Kembalikan',p.id)]));
const judulHalaman = (j, aksi, teks) => `<div class="head"><h1>${j}</h1>${tombol(aksi,teks,'','primary')}</div>`;

// ===== Halaman =====
let cari = '', filter = 'Semua';
const halaman = {
  dashboard() {
    const tersedia = db.buku.reduce((n,b) => n + b.stok, 0), keluar = aktif().length;
    const jam = new Date().getHours();
    const salam = jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam';
    const kartu = [['Total buku',tersedia+keluar],['Buku tersedia',tersedia],['Buku dipinjam',keluar],['Total anggota',db.anggota.length]];
    return `<section class="hero"><h1>Selamat ${salam} 👋</h1><p>Yuk, lanjutkan petualangan membaca di perpustakaan.</p>${tombol('pinjam','Pinjam buku','','primary')}</section>
    <div class="stats">${kartu.map(([t,n]) => `<div class="card"><small>${t}</small><strong>${n}</strong></div>`).join('')}</div>
    <h2>Koleksi perpustakaan</h2><div class="shelf">${db.buku.map(b => `<div class="cover" style="--h:${hue(b.id)}">${esc(b.judul)}<small>${esc(b.penulis)}</small></div>`).join('')}</div>
    <h2>Peminjaman terbaru</h2>${tabelPinjam([...db.pinjam].sort((a,b) => b.pinjam.localeCompare(a.pinjam) || b.id - a.id).slice(0,5))}`;
  },
  buku() {
    return judulHalaman('Data buku','tambahBuku','+ Tambah buku') +
    `<div class="tools"><input id="cari" placeholder="Cari judul atau penulis..." value="${esc(cari)}">
    ${['Semua',...KATEGORI].map(k => tombol('filter',k,k,k === filter ? 'primary' : '')).join('')}</div><div id="daftar">${daftarBuku()}</div>`;
  },
  peminjaman: () => judulHalaman('Peminjaman','pinjam','+ Pinjam buku') + tabelPinjam([...db.pinjam].reverse()),
  anggota: () => judulHalaman('Data anggota','tambahAnggota','+ Tambah anggota') +
    tabel(['Nomor','Nama','Kelas/Jurusan','Aksi'], db.anggota.map(a => [a.nomor, esc(a.nama), esc(a.kelas), tombol('hapusAnggota','Hapus',a.id,'danger')]))
};

function daftarBuku() {
  const q = cari.toLowerCase();
  const hasil = db.buku.filter(b => (filter === 'Semua' || b.kategori === filter) && (b.judul + ' ' + b.penulis).toLowerCase().includes(q));
  return tabel(['Buku','Penulis','Kategori','Tahun','Stok','Status','Aksi'], hasil.map(b => [
    `<div class="book"><div class="mini" style="--h:${hue(b.id)}">📕</div>${esc(b.judul)}</div>`,
    esc(b.penulis), b.kategori, b.tahun, b.stok, badge(b.stok > 0 ? 'Tersedia' : 'Dipinjam'),
    `<div>${tombol('editBuku','Edit',b.id)} ${tombol('hapusBuku','Hapus',b.id,'danger')}</div>`]));
}

function render() {
  const h = location.hash.slice(1), aktifHal = halaman[h] ? h : 'dashboard';
  $('#app').innerHTML = halaman[aktifHal]();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + aktifHal));
}

// ===== Modal & notifikasi =====
let timer;
function toast(pesan) {
  $('#toast').textContent = pesan; $('#toast').classList.add('show');
  clearTimeout(timer); timer = setTimeout(() => $('#toast').classList.remove('show'), 2500);
}
// Satu fungsi modal untuk semua form dan konfirmasi
function modal(judul, isi, teks, onOk) {
  $('#modal').innerHTML = `<form><h2 style="margin-top:0">${judul}</h2>${isi}<div class="actions"><button type="button" data-aksi="tutup">Batal</button><button class="primary">${teks}</button></div></form>`;
  $('#modal form').onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    for (const k in data) data[k] = data[k].trim();
    if (Object.values(data).includes('')) return toast('Semua kolom wajib diisi');
    if (onOk(data) === false) return; // false = form tetap terbuka
    $('#modal').close(); simpan(); render();
  };
  $('#modal').showModal();
}
const input = (label, name, value = '', attr = '') => `<label>${label}<input name="${name}" value="${esc(value)}" required ${attr}></label>`;
const pilih = (label, name, opsi, terpilih) => `<label>${label}<select name="${name}" required>${opsi.map(([v,t]) => `<option value="${v}" ${v === terpilih ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;

