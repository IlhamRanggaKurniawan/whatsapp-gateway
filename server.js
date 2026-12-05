import express from 'express'
import { wa, start, snapshot, requestPairing, logout, sendText } from './wa.js'
const PORT = process.env.PORT || 3000
const HOST = process.env.HOST || '127.0.0.1'

const app = express()
app.use(express.json())
app.use(express.static('public'))

app.get('/api/status', (req, res) => res.json(snapshot()))

app.get('/api/events', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  })
  res.flushHeaders()

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`)
  send(snapshot()) 
  wa.on('update', send)

  const ping = setInterval(() => res.write(': ping\n\n'), 25000)
  req.on('close', () => {
    wa.off('update', send)
    clearInterval(ping)
  })
})

app.post('/api/pair', async (req, res) => {
  try {
    const code = await requestPairing(req.body?.phone)
    res.json({ ok: true, code })
  } catch (err) {
    res.status(400).json({ ok: false, message: err.message })
  }
})

app.post('/api/send', async (req, res) => {
  try {
    await sendText(req.body?.phone, req.body?.text)
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ ok: false, message: err.message })
  }
})

app.post('/api/logout', async (req, res) => {
  await logout()
  res.json({ ok: true })
})

app.listen(PORT, HOST, () => {
  console.log(`Buka http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`)
})

start().catch((err) => console.error('Gagal memulai Baileys:', err))
