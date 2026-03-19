const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

function uint32BE(value) {
  const buf = Buffer.alloc(4)
  buf.writeUInt32BE(value >>> 0, 0)
  return buf
}

function createChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii')
  const len = uint32BE(data.length)
  const combined = Buffer.concat([typeBytes, data])
  const crc = computeCRC(combined)
  return Buffer.concat([len, typeBytes, data, uint32BE(crc)])
}

function computeCRC(data) {
  let crc = 0xFFFFFFFF
  const table = makeCRCTable()
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8)
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}

let crcTableCache = null
function makeCRCTable() {
  if (crcTableCache) return crcTableCache
  const table = []
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
    }
    table[n] = c
  }
  crcTableCache = table
  return table
}

function createPNG(size, bgR, bgG, bgB, fgR, fgG, fgB) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  const ihdrData = Buffer.concat([
    uint32BE(size),
    uint32BE(size),
    Buffer.from([8, 2, 0, 0, 0]),
  ])
  const ihdr = createChunk('IHDR', ihdrData)

  const rawData = Buffer.alloc((1 + size * 3) * size)
  const cx = size / 2
  const cy = size / 2
  const r = size * 0.38

  for (let y = 0; y < size; y++) {
    const offset = y * (1 + size * 3)
    rawData[offset] = 0
    for (let x = 0; x < size; x++) {
      const dx = x - cx
      const dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)
      let pr, pg, pb

      if (dist <= r) {
        pr = fgR; pg = fgG; pb = fgB
        const innerR = r * 0.55
        if (dist <= innerR) {
          const textX = cx - size * 0.25
          const textW = size * 0.5
          if (x >= textX && x <= textX + textW && y >= cy - size * 0.08 && y <= cy + size * 0.08) {
            pr = bgR; pg = bgG; pb = bgB
          }
        }
      } else {
        pr = bgR; pg = bgG; pb = bgB
      }

      rawData[offset + 1 + x * 3] = pr
      rawData[offset + 1 + x * 3 + 1] = pg
      rawData[offset + 1 + x * 3 + 2] = pb
    }
  }

  const compressed = zlib.deflateSync(rawData, { level: 9 })
  const idat = createChunk('IDAT', compressed)
  const iend = createChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdr, idat, iend])
}

const iconsDir = path.join(__dirname, '..', 'public', 'icons')
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true })
}

const sizes = [16, 32, 48, 128]
sizes.forEach(size => {
  const png = createPNG(size, 0, 0, 0, 176, 241, 39)
  const filePath = path.join(iconsDir, `icon${size}.png`)
  fs.writeFileSync(filePath, png)
  console.log(`Generated ${filePath}`)
})

console.log('Icons generated successfully!')
