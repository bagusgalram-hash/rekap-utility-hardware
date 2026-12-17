const CACHE_NAME = 'rekap-utility-v1';
// Sesuaikan daftar file di bawah ini dengan nama file yang ada di repositori Anda
const urlsToCache = [
  './',
  './index.html',
  './manifest.json'
  // Jika Anda punya file CSS/JS terpisah, tambahkan di sini, contoh:
  // './style.css',
  // './script.js'
];

// Event Install: Menyimpan file ke dalam cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache berhasil dibuka');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Event Activate: Membersihkan cache lama jika ada pembaruan
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Event Fetch: Mengambil data dari jaringan terlebih dahulu, jika offline baru dari cache (Network First)
// Strategi ini cocok untuk aplikasi rekap/utility agar data selalu terbaru
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Jika berhasil mengambil dari internet, simpan salinannya ke cache
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // Jika offline / gagal konek internet, gunakan file dari cache
        return caches.match(event.request);
      })
  );
});
