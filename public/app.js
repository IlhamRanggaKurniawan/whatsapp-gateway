// Sisi browser: menerima status dari server (SSE) dan mengatur tampilan.
const $ = (sel) => document.querySelector(sel)

const el = {
  msgPhone: $('#msg-phone'),
  sendForm: $('#send-form'),
  msgText: $('#msg-text'),
  sendBtn: $('#send-btn'),
  sendMsg: $('#send-msg'),
  badge: $('#badge'),
  viewLogin: $('#view-login'),
  viewConnected: $('#view-connected'),
  qrImg: $('#qr-img'),
  qrWait: $('#qr-wait'),
  qrMsg: $('#qr-msg'),
  serverError: $('#server-error'),
  pairForm: $('#pair-form'),
  pairBtn: $('#pair-btn'),
  pairError: $('#pair-error'),
  pairResult: $('#pair-result'),
  pairCode: $('#pair-code'),
  phone: $('#phone'),
  userName: $('#user-name'),
  userNumber: $('#user-number'),
  logoutBtn: $('#logout-btn'),
}

function setBadge(text, cls = '') {
  el.badge.textContent = text
  el.badge.className = 'badge ' + cls
}

// Dipanggil setiap kali server mengirim status baru
function render(s) {
  const connected = s.status === 'connected'
  el.viewLogin.hidden = connected
  el.viewConnected.hidden = !connected

  if (connected) {
    setBadge('Terhubung', 'ok')
    el.userName.textContent = s.user?.name || '-'
    el.userNumber.textContent = s.user?.number ? '+' + s.user.number : '-'
    return
  }

  setBadge(s.status === 'starting' ? 'Menghubungkan...' : 'Menunggu login')

  // QR
  if (s.qr) {
    el.qrImg.src = s.qr
    el.qrImg.hidden = false
    el.qrWait.hidden = true
  } else {
    el.qrImg.hidden = true
    el.qrWait.hidden = false
    el.qrMsg.textContent = 'Menyiapkan QR...'
  }

  // Kode pairing
  el.pairResult.hidden = !s.pairingCode
  if (s.pairingCode) el.pairCode.textContent = s.pairingCode

  // Pesan error koneksi dari server (misalnya internet putus)
  el.serverError.hidden = !s.error
  if (s.error) el.serverError.textContent = 'Koneksi bermasalah: ' + s.error + ' (mencoba lagi...)'
}

// Tab "Scan QR" / "Kode Pairing"
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === btn))
    $('#tab-qr').hidden = btn.dataset.tab !== 'qr'
    $('#tab-pair').hidden = btn.dataset.tab !== 'pair'
  })
})

// Minta kode pairing
el.pairForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  el.pairError.hidden = true
  el.pairBtn.disabled = true
  try {
    const res = await fetch('/api/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: el.phone.value }),
    })
    const data = await res.json()
    if (!data.ok) throw new Error(data.message)
    // kode akan tampil lewat render() ketika server mengirim status baru
  } catch (err) {
    el.pairError.textContent = err.message
    el.pairError.hidden = false
  } finally {
    el.pairBtn.disabled = false
  }
})

// Kirim pesan
el.sendForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  el.sendBtn.disabled = true
  el.sendMsg.hidden = true
  try {
    const res = await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: el.msgPhone.value, text: el.msgText.value }),
    })
    const data = await res.json()
    if (!data.ok) throw new Error(data.message)
    el.sendMsg.textContent = 'Pesan terkirim'
    el.sendMsg.className = 'hi-msg ok-text'
    el.msgText.value = '' // kosongkan kolom setelah terkirim
  } catch (err) {
    el.sendMsg.textContent = err.message
    el.sendMsg.className = 'hi-msg error'
  } finally {
    el.sendMsg.hidden = false
    el.sendBtn.disabled = false
  }
})

// Logout
el.logoutBtn.addEventListener('click', async () => {
  if (!confirm('Yakin ingin logout dari WhatsApp?')) return
  el.logoutBtn.disabled = true
  await fetch('/api/logout', { method: 'POST' })
  el.logoutBtn.disabled = false
})

// Hubungkan ke server untuk menerima status secara langsung
const es = new EventSource('/api/events')
es.onmessage = (e) => render(JSON.parse(e.data))
es.onerror = () => setBadge('Server terputus', 'bad')
