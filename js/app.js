// ===== Aksi tombol =====
function formBuku(b) {
  modal(b ? 'Edit buku' : 'Tambah buku',
    input('Judul','judul',b?.judul) + input('Penulis','penulis',b?.penulis) +
    pilih('Kategori','kategori',KATEGORI.map(k => [k,k]),b?.kategori) +
    input('Tahun terbit','tahun',b?.tahun,`type="number" min="1900" max="${new Date().getFullYear()}"`) +
    input('Stok di rak','stok',b?.stok ?? 1,'type="number" min="0"'), 'Simpan', d => {
      d.tahun = +d.tahun; d.stok = +d.stok;
      if (b) Object.assign(b, d); else db.buku.push({id:db.next++, ...d});
      toast(b ? 'Buku berhasil diedit' : 'Buku berhasil ditambah');
    });
}
function hapus(jenis, id) {
  const kunci = jenis === 'buku' ? 'bukuId' : 'anggotaId';
  if (aktif().some(p => p[kunci] === id)) return toast('Tidak bisa dihapus, masih ada pinjaman aktif');
  const item = db[jenis].find(x => x.id === id);
  modal('Hapus data?', `<p>"${esc(item.judul || item.nama)}" akan dihapus permanen.</p>`, 'Hapus', () => {
    db[jenis] = db[jenis].filter(x => x.id !== id); toast('Data berhasil dihapus');
  });
}
const aksi = {
  tutup: () => $('#modal').close(),
  filter: k => { filter = k; render(); },
  tambahBuku: () => formBuku(),
  editBuku: id => formBuku(db.buku.find(b => b.id === +id)),
  hapusBuku: id => hapus('buku', +id),
  hapusAnggota: id => hapus('anggota', +id),
  tambahAnggota: () => modal('Tambah anggota', input('Nama','nama') + input('Kelas/Jurusan','kelas'), 'Simpan', d => {
    const no = db.noAnggota = (db.noAnggota || 5) + 1; // nomor tidak dipakai ulang
    db.anggota.push({id:db.next++, nomor:'AG-' + String(no).padStart(3,'0'), ...d});
    toast('Anggota berhasil ditambah');
  }),
  pinjam() {
    const ada = db.buku.filter(b => b.stok > 0);
    if (!ada.length || !db.anggota.length) return toast('Butuh anggota dan buku yang stoknya tersedia');
    modal('Pinjam buku',
      pilih('Nama anggota','a',db.anggota.map(a => [a.id, `${a.nama} (${a.nomor})`])) +
      pilih('Buku','b',ada.map(b => [b.id, `${b.judul} (stok ${b.stok})`])) +
      input('Tanggal pinjam','p',tgl(),'type="date"') + input('Tanggal kembali','k',tgl(7),'type="date"'), 'Pinjam', d => {
        if (d.k < d.p) { toast('Tanggal kembali tidak boleh sebelum tanggal pinjam'); return false; }
        const a = db.anggota.find(x => x.id === +d.a), b = db.buku.find(x => x.id === +d.b);
        b.stok--; // stok otomatis berkurang
        db.pinjam.push({id:db.next++, anggotaId:a.id, bukuId:b.id, nama:a.nama, judul:b.judul, pinjam:d.p, kembali:d.k, dikembalikan:false});
        toast('Buku berhasil dipinjam');
      });
  },
  kembali(id) {
    const p = db.pinjam.find(x => x.id === +id);
    p.dikembalikan = true;
    const b = db.buku.find(x => x.id === p.bukuId);
    if (b) b.stok++; // stok otomatis bertambah
    simpan(); render(); toast('Buku berhasil dikembalikan');
  }
};

// ===== Event =====
document.addEventListener('click', e => {
  const t = e.target.closest('[data-aksi]');
  if (t) aksi[t.dataset.aksi](t.dataset.id);
});
// Pencarian: hanya daftar yang digambar ulang agar kursor tidak hilang
document.addEventListener('input', e => {
  if (e.target.id === 'cari') { cari = e.target.value; $('#daftar').innerHTML = daftarBuku(); }
});
window.addEventListener('hashchange', render);
render();
