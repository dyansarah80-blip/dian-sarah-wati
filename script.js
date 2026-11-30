/* script.js - fitur JavaScript halaman Biodata Dian Sarah Wati */

const root = document.documentElement;
const header = document.getElementById('header');
const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lagiMalam = () => root.getAttribute('data-tema') === 'malam';

/* 1. Tombol ganti mode terang / gelap */
const tombolTema = document.getElementById('tombolTema');
const labelTema = document.getElementById('labelTema');

function tampilkanTombol() {
  // tombol menawarkan mode yang BELUM aktif
  labelTema.textContent = lagiMalam() ? 'Mode terang' : 'Mode gelap';
}

tombolTema.addEventListener('click', function () {
  const baru = lagiMalam() ? 'siang' : 'malam';
  root.setAttribute('data-tema', baru);
  try { localStorage.setItem('tema', baru); } catch (e) {}
  tampilkanTombol();
});
tampilkanTombol();

/* 2. Tinggi header disimpan ke CSS supaya klik menu tidak tertutup header */
function ukurHeader() {
  root.style.setProperty('--tinggi-header', header.offsetHeight + 'px');
}
ukurHeader();
window.addEventListener('resize', ukurHeader);

/* 3. Sapaan sesuai jam + efek mengetik */
function sapaanWaktu() {
  const jam = new Date().getHours();
  if (jam < 11) return 'Selamat pagi';
  if (jam < 15) return 'Selamat siang';
  if (jam < 18) return 'Selamat sore';
  return 'Selamat malam';
}

const elSapaan = document.getElementById('sapaan');
const hurufSapaan = Array.from(sapaanWaktu() + ', saya Dian Sarah Wati 👋');

if (kurangGerak) {
  elSapaan.textContent = hurufSapaan.join('');
} else {
  let urutan = 0;
  elSapaan.classList.add('mengetik');
  (function ketik() {
    elSapaan.textContent = hurufSapaan.slice(0, urutan).join('');
    if (urutan < hurufSapaan.length) {
      urutan++;
      setTimeout(ketik, 70);
    } else {
      elSapaan.classList.remove('mengetik');
    }
  })();
}

/* 4. Tanggal dan jam yang berjalan di header */
const elTanggal = document.getElementById('tanggal');
const elJam = document.getElementById('jam');

function updateJam() {
  const sekarang = new Date();
  elTanggal.textContent = sekarang.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  elJam.textContent = sekarang.toLocaleTimeString('id-ID');
}
updateJam();
setInterval(updateJam, 1000);

/* 5. Umur otomatis + hitung mundur ulang tahun */
function hitungUmur() {
  const lahir = new Date(2007, 6, 27);      // bulan 6 = Juli (hitungan mulai dari 0)
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);

  let umur = hariIni.getFullYear() - lahir.getFullYear();
  let ultah = new Date(hariIni.getFullYear(), 6, 27);
  if (hariIni < ultah) umur--;

  const hariH = hariIni.getTime() === ultah.getTime();
  if (hariIni > ultah) ultah = new Date(hariIni.getFullYear() + 1, 6, 27);
  const sisaHari = Math.round((ultah - hariIni) / 86400000);   // 86400000 ms = 1 hari

  return { umur: umur, sisaHari: sisaHari, hariH: hariH };
}

const dataUmur = hitungUmur();
document.getElementById('umurData').textContent = dataUmur.umur + ' tahun';
document.getElementById('chipUmur').textContent = dataUmur.umur + ' tahun';
document.getElementById('chipUltah').textContent = dataUmur.hariH
  ? 'Hari ini ulang tahunku 🎂'
  : 'Ulang tahun ' + dataUmur.sisaHari + ' hari lagi';

/* 6. Menu aktif mengikuti posisi scroll (scrollspy) */
const menu = document.getElementById('menu');
const linkMenu = Array.from(menu.querySelectorAll('a'));
const daftarBagian = Array.from(document.querySelectorAll('main section[id]'));
let menuTerakhir = '';

function tandaiMenu() {
  // garis acuan: di bawah header + 35% tinggi layar, supaya menu berpindah tepat waktu
  const batas = header.offsetHeight + window.innerHeight * 0.35;
  let aktif = daftarBagian[0].id;

  daftarBagian.forEach(function (bagian) {
    if (bagian.getBoundingClientRect().top <= batas) aktif = bagian.id;
  });

  // kalau sudah sampai paling bawah, tandai menu terakhir
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    aktif = daftarBagian[daftarBagian.length - 1].id;
  }

  if (aktif === menuTerakhir) return;
  menuTerakhir = aktif;

  linkMenu.forEach(function (a) {
    const cocok = a.getAttribute('href') === '#' + aktif;
    a.classList.toggle('aktif', cocok);
    if (cocok) {
      a.setAttribute('aria-current', 'true');
      // geser menu (di HP) supaya tombol aktif terlihat di tengah
      menu.scrollTo({
        left: a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2,
        behavior: kurangGerak ? 'auto' : 'smooth'
      });
    } else {
      a.removeAttribute('aria-current');
    }
  });
}

/* 7. Garis progres scroll + tombol kembali ke atas */
const elProgres = document.getElementById('progres');
const tombolAtas = document.getElementById('keAtas');
let menungguFrame = false;

function saatScroll() {
  const tinggi = document.documentElement.scrollHeight - window.innerHeight;
  const persen = tinggi > 0 ? (window.scrollY / tinggi) * 100 : 0;
  elProgres.style.width = persen + '%';
  tombolAtas.classList.toggle('tampil', window.scrollY > 400);
  tandaiMenu();
  menungguFrame = false;
}

window.addEventListener('scroll', function () {
  // requestAnimationFrame: hitung maksimal sekali per frame agar ringan
  if (!menungguFrame) {
    menungguFrame = true;
    requestAnimationFrame(saatScroll);
  }
});
saatScroll();

tombolAtas.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: kurangGerak ? 'auto' : 'smooth' });
});

/* 8. Klik untuk menyalin nomor HP / email */
const elToast = document.getElementById('toast');
let timerToast;

function tampilkanToast(pesan) {
  elToast.textContent = pesan;
  elToast.classList.add('tampil');
  clearTimeout(timerToast);
  timerToast = setTimeout(function () { elToast.classList.remove('tampil'); }, 1800);
}

document.querySelectorAll('.salin').forEach(function (el) {
  el.addEventListener('click', function () {
    const nilai = el.dataset.salin;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(nilai).then(
        function () { tampilkanToast('Tersalin: ' + nilai); },
        function () { tampilkanToast('Gagal menyalin'); }
      );
    } else {
      tampilkanToast('Browser belum mendukung salin');
    }
  });
});

/* 9. Ledakan emoji saat foto diklik */
document.getElementById('foto').addEventListener('click', function (e) {
  if (kurangGerak) return;
  const bentuk = lagiMalam() ? ['✨', '⭐', '💜', '🌙'] : ['❤️', '💖', '💗', '🌸'];
  const jumlah = 16;

  for (let i = 0; i < jumlah; i++) {
    const el = document.createElement('span');
    el.className = 'ledak';
    el.textContent = bentuk[i % bentuk.length];

    const sudut = (i / jumlah) * Math.PI * 2;   // bagi lingkaran jadi 16 arah
    const jarak = 80 + Math.random() * 80;
    el.style.left = e.clientX + 'px';
    el.style.top = e.clientY + 'px';
    el.style.fontSize = (18 + Math.random() * 14) + 'px';
    el.style.setProperty('--dx', Math.cos(sudut) * jarak + 'px');
    el.style.setProperty('--dy', Math.sin(sudut) * jarak + 'px');

    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 900);
  }
});

/* 10. Hiasan melayang: love saat terang, bintang saat gelap */
function buatLove() {
  const bentuk = lagiMalam() ? ['⭐', '✨', '🌙', '💜'] : ['❤️', '💖', '💗', '💕'];

  const love = document.createElement('span');
  love.className = 'love';
  love.textContent = bentuk[Math.floor(Math.random() * bentuk.length)];
  love.style.left = Math.random() * 100 + 'vw';
  love.style.fontSize = (14 + Math.random() * 22) + 'px';
  const durasi = 5 + Math.random() * 5;
  love.style.animationDuration = durasi + 's';
  love.style.setProperty('--geser', (Math.random() * 160 - 80) + 'px');

  document.body.appendChild(love);
  setTimeout(function () { love.remove(); }, durasi * 1000);
}

if (!kurangGerak) setInterval(buatLove, 600);

/* 11. Formulir "Hubungi saya": validasi lalu kirim lewat email / WhatsApp */
const EMAIL_TUJUAN = 'dyansarah677@gmail.com';
const NOMOR_WA = '6285250952492';          // 0852... diubah ke format internasional 62852...

const form = document.getElementById('formKontak');
const statusForm = document.getElementById('statusForm');
const idKolom = ['nama', 'email', 'subjek', 'pesan'];

const aturan = {
  nama:   { min: 3,  pesan: 'Nama minimal 3 huruf.' },
  email:  { min: 5,  pesan: 'Email terlalu pendek.' },
  subjek: { min: 3,  pesan: 'Subjek minimal 3 huruf.' },
  pesan:  { min: 10, pesan: 'Pesan minimal 10 huruf.' }
};

function tampilkanGalat(id, teks) {
  document.getElementById('galat-' + id).textContent = teks;
  document.getElementById(id).setAttribute('aria-invalid', teks ? 'true' : 'false');
}

function periksa(id) {
  const nilai = document.getElementById(id).value.trim();
  let galat = '';

  if (nilai === '') {
    galat = 'Kolom ini wajib diisi.';
  } else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai)) {
    galat = 'Format email belum benar, contoh: nama@gmail.com';
  } else if (nilai.length < aturan[id].min) {
    galat = aturan[id].pesan;
  }

  tampilkanGalat(id, galat);
  return galat === '';
}

function semuaValid() {
  // map (bukan every) supaya SEMUA kolom diperiksa dan semua galat tampil sekaligus
  const hasil = idKolom.map(periksa);
  const pertamaSalah = idKolom[hasil.indexOf(false)];
  if (pertamaSalah) document.getElementById(pertamaSalah).focus();
  return hasil.indexOf(false) === -1;
}

function tampilkanStatus(teks, jenis) {
  statusForm.textContent = teks;
  statusForm.className = 'status ' + jenis;
}

function kirim(metode) {
  if (!semuaValid()) {
    tampilkanStatus('Periksa lagi kolom yang ditandai merah.', 'gagal');
    return;
  }

  const nama = document.getElementById('nama').value.trim();
  const email = document.getElementById('email').value.trim();
  const subjek = document.getElementById('subjek').value.trim();
  const pesan = document.getElementById('pesan').value.trim();

  if (metode === 'wa') {
    const teks = 'Halo Dian, saya ' + nama + ' (' + email + ').\n\nSubjek: ' + subjek + '\n\n' + pesan;
    window.open('https://wa.me/' + NOMOR_WA + '?text=' + encodeURIComponent(teks), '_blank', 'noopener');
  } else {
    const isi = 'Nama: ' + nama + '\nEmail: ' + email + '\n\n' + pesan;
    window.location.href = 'mailto:' + EMAIL_TUJUAN +
      '?subject=' + encodeURIComponent(subjek) +
      '&body=' + encodeURIComponent(isi);
  }

  tampilkanStatus('Aplikasi ' + (metode === 'wa' ? 'WhatsApp' : 'email') +
    ' dibuka. Tinggal tekan kirim di sana.', 'berhasil');
}

form.addEventListener('submit', function (e) {
  e.preventDefault();               // cegah halaman reload
  kirim('email');
});
document.getElementById('kirimWA').addEventListener('click', function () { kirim('wa'); });

// hapus pesan galat begitu pengguna mulai memperbaiki isiannya
idKolom.forEach(function (id) {
  document.getElementById(id).addEventListener('input', function () {
    if (document.getElementById(id).getAttribute('aria-invalid') === 'true') periksa(id);
  });
});

// penghitung huruf untuk kolom pesan
const kolomPesan = document.getElementById('pesan');
const elHitung = document.getElementById('hitung');
kolomPesan.addEventListener('input', function () {
  elHitung.textContent = kolomPesan.value.length + '/' + kolomPesan.maxLength;
});
