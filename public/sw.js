// Service worker: giúp web mở được cả khi mất mạng.
// Trình duyệt chạy file này ngầm, đứng giữa trang web và mạng:
//   - Trang (HTML): luôn lấy bản mới nhất; mất mạng thì dùng bản đã lưu lần trước.
//   - File trong /assets (code, CSS, font): tên file có mã riêng cho từng phiên bản nên không bao giờ đổi,
//     lấy từ bộ nhớ trước cho nhanh.
// Dữ liệu tủ đồ không nằm ở đây: Firestore tự giữ bản sao riêng (xem src/firebase.js).
// Đăng nhập Google, Firestore, thời tiết… là trang web khác nên service worker không động vào.

const CACHE = 'tu-do-v1'
const STATIC = ['/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/apple-touch-icon.png']

// Các file code và CSS mà trang HTML này cần
function assetsIn(html) {
  return [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
}

// Lưu trang HTML mới cùng các file nó cần; bỏ code và CSS của các phiên bản cũ cho đỡ tốn chỗ
async function keepPage(request, response) {
  const cache = await caches.open(CACHE)
  await cache.put(request, response)

  // Các file mà những trang đã lưu đang cần
  const needed = new Set()
  for (const key of await cache.keys()) {
    const page = await cache.match(key)
    if (!page || !(page.headers.get('content-type') || '').includes('text/html')) continue
    for (const path of assetsIn(await page.text())) needed.add(path)
  }
  for (const path of needed) {
    if (!(await cache.match(path))) await cache.add(path).catch(() => {})
  }
  for (const key of await cache.keys()) {
    const path = new URL(key.url).pathname
    if (/^\/assets\/.+\.(js|css)$/.test(path) && !needed.has(path)) await cache.delete(key)
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(STATIC).catch(() => {})
      try {
        const response = await fetch('/', { cache: 'no-cache' })
        if (response.ok) await keepPage(new Request('/'), response)
      } catch {
        // Mất mạng lúc cài: lần mở sau sẽ lưu
      }
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request)
          if (response.ok && (response.headers.get('content-type') || '').includes('text/html')) {
            event.waitUntil(keepPage(request, response.clone()))
          }
          return response
        } catch {
          // Mất mạng: trang đã lưu, không có thì trang chủ
          return (await caches.match(request)) || (await caches.match('/')) || Response.error()
        }
      })(),
    )
    return
  }

  if (url.pathname.startsWith('/assets/') || STATIC.includes(url.pathname)) {
    event.respondWith(
      (async () => {
        const hit = await caches.match(request)
        if (hit) return hit
        const response = await fetch(request)
        if (response.ok) {
          const copy = response.clone()
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)))
        }
        return response
      })(),
    )
  }
})
