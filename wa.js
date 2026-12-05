import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys'
import pino from 'pino'
import QRCode from 'qrcode'
import { EventEmitter } from 'node:events'
import { rm } from 'node:fs/promises'

const AUTH_DIR = 'auth_info'

export const wa = new EventEmitter()

const TARGET_NUMBER = '085126694542'

const state = {
  status: 'starting',
  qr: null,         
  pairingCode: null, 
  user: null,       
  error: null,      
}

let sock = null      
let retry = 0       
let timer = null    

export const snapshot = () => ({ ...state })

function setState(patch) {
  Object.assign(state, patch)
  wa.emit('update', snapshot())
}

const withTimeout = (promise, ms, msg) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(msg)), ms)),
  ])
  
export async function sendText(phone, text) {
  text = String(text || '').trim()
  if (!text) throw new Error('Pesan tidak boleh kosong')
  if (text.length > 1000) throw new Error('Pesan terlalu panjang (maksimal 1000 karakter)')

  // 08xx -> 628xx, buang karakter non-angka
  let number = String(phone || '').replace(/\D/g, '')
  if (number.startsWith('0')) number = '62' + number.slice(1)
  if (number.length < 8 || number.length > 15) {
    throw new Error('Nomor tidak valid. Contoh: 6281234567890 atau 081234567890')
  }

  if (!sock || state.status !== 'connected') throw new Error('WhatsApp belum terhubung')

  const [result] = await withTimeout(
    sock.onWhatsApp(number),
    15000,
    'Gagal mengecek nomor tujuan (timeout)'
  )
  if (!result?.exists) throw new Error('Nomor tujuan tidak terdaftar di WhatsApp')

  await withTimeout(
    sock.sendMessage(result.jid, { text }),
    20000,
    'Pengiriman pesan timeout'
  )
}

export async function start() {
  clearTimeout(timer)
  const { state: auth, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
  
  let version
  try {
    ;({ version } = await fetchLatestBaileysVersion())
  } catch {}

  const s = makeWASocket({
    auth,
    ...(version ? { version } : {}),
    browser: Browsers.ubuntu('Chrome'),
    logger: pino({ level: 'silent' }),
    markOnlineOnConnect: false,
    syncFullHistory: false,
  })
  sock = s

  s.ev.on('creds.update', saveCreds)

  s.ev.on('connection.update', async (update) => {
    if (s !== sock) return 

    const { connection, lastDisconnect, qr } = update

   
    if (qr) {
      const img = await QRCode.toDataURL(qr, { width: 300, margin: 1 })
      if (s !== sock) return
      if (state.status !== 'waiting_pairing') {
        setState({ status: 'waiting_qr', qr: img, error: null })
      }
    }

    if (connection === 'open') {
      retry = 0
      const id = s.user?.id || ''
      setState({
        status: 'connected',
        qr: null,
        pairingCode: null,
        error: null,
        user: { name: s.user?.name || '(tanpa nama)', number: id.split(':')[0].split('@')[0] },
      })
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode
      const message = lastDisconnect?.error?.message || 'Koneksi terputus'

      if (code === DisconnectReason.loggedOut) {
        await resetSession()
        return
      }

      setState({ status: 'starting', qr: null, pairingCode: null, user: null, error: message })

      const delay = code === DisconnectReason.restartRequired ? 500 : Math.min(30000, 2000 * 2 ** retry++)
      timer = setTimeout(() => start().catch(onStartError), delay)
    }
  })
}

function onStartError(err) {
  setState({ status: 'starting', error: err.message })
  timer = setTimeout(() => start().catch(onStartError), 5000)
}

async function resetSession() {
  const old = sock
  sock = null
  try { old?.end(undefined) } catch {}
  await rm(AUTH_DIR, { recursive: true, force: true })
  retry = 0
  setState({ status: 'starting', qr: null, pairingCode: null, user: null, error: null })
  await start().catch(onStartError)
}

export async function requestPairing(phone) {
  let number = String(phone || '').replace(/\D/g, '')
  if (number.startsWith('0')) number = '62' + number.slice(1)
  if (number.length < 8 || number.length > 15) {
    throw new Error('Nomor tidak valid. Gunakan kode negara, contoh 6281234567890')
  }
  if (!sock) throw new Error('Server belum siap, coba lagi sebentar')
  if (sock.authState.creds.registered) throw new Error('Sudah login. Logout dulu untuk ganti akun')

  let code
  try {
    code = await sock.requestPairingCode(number)
  } catch {
    throw new Error('Belum tersambung ke WhatsApp. Tunggu beberapa detik lalu coba lagi')
  }
  code = code.match(/.{1,4}/g).join('-') 
  setState({ status: 'waiting_pairing', qr: null, pairingCode: code, error: null })
  return code
}

export async function logout() {
  const old = sock
  sock = null
  try { await old?.logout() } catch {}
  await resetSession()
}
