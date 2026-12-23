// ===== Login sederhana (untuk demo sekolah) =====
const AKUN = {user:'admin', pass:'admin123'}; // ganti di sini
const SESI = 'perpus-login';
const kunci = terkunci => document.body.classList.toggle('locked', terkunci);

// Tetap login saat di-refresh, keluar otomatis saat tab ditutup
kunci(sessionStorage.getItem(SESI) !== 'ya');

$('#login form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.user.value.trim() !== AKUN.user || f.pass.value !== AKUN.pass) {
    $('#salah').textContent = 'Username atau password salah';
    return;
  }
  sessionStorage.setItem(SESI, 'ya');
  f.reset(); $('#salah').textContent = '';
  location.hash = 'dashboard';
  kunci(false); toast('Berhasil masuk');
});

aksi.logout = () => { sessionStorage.removeItem(SESI); kunci(true); };
