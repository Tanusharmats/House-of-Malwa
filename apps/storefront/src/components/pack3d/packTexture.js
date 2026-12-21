// Draws the printed artwork for the front and back of the pouch onto canvases,
// which become the textures of the 3D model. Swap these for photos of the real
// packet (front.jpg / back.jpg) when they are available.

export const TEX_W = 1024
export const TEX_H = 1434 // same ratio as the pouch (2 : 2.8)
const SEAL = 0.0643 // seal height as a share of the full height (0.18 / 2.8)

function sevPattern(ctx, colour, w, h) {
  ctx.save()
  ctx.strokeStyle = colour
  ctx.globalAlpha = 0.16
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  for (let y = -40; y < h + 40; y += 46) {
    ctx.beginPath()
    for (let x = -20; x <= w + 20; x += 8) {
      const yy = y + Math.sin(x / 26 + y) * 9 + x * 0.12
      x === -20 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy)
    }
    ctx.stroke()
  }
  ctx.restore()
}

function seals(ctx, accent) {
  const s = TEX_H * SEAL
  ctx.save()
  ctx.fillStyle = accent
  ctx.globalAlpha = 0.12
  ctx.fillRect(0, 0, TEX_W, s)
  ctx.fillRect(0, TEX_H - s, TEX_W, s)
  ctx.globalAlpha = 0.28
  ctx.lineWidth = 3
  ctx.strokeStyle = accent
  for (let x = 6; x < TEX_W; x += 14) {
    ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, s - 8); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(x, TEX_H - s + 8); ctx.lineTo(x, TEX_H - 8); ctx.stroke()
  }
  // tear notch marks
  ctx.globalAlpha = 0.5
  ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(22, s * 0.5); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(TEX_W, s * 0.5); ctx.lineTo(TEX_W - 22, s * 0.5); ctx.stroke()
  ctx.restore()
}

function vegMark(ctx, x, y, r) {
  ctx.save()
  ctx.fillStyle = '#fff'
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.strokeStyle = '#1b8a3a'
  ctx.lineWidth = r * 0.16
  ctx.strokeRect(x - r, y - r, r * 2, r * 2)
  ctx.fillStyle = '#1b8a3a'
  ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}

export function drawFront(canvas, product, sizeLabel) {
  const ctx = canvas.getContext('2d')
  const { colour, accent, name } = product
  const W = TEX_W, H = TEX_H, cx = W / 2
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, W, H)
  sevPattern(ctx, accent, W, H)
  seals(ctx, accent)

  // window band at the bottom showing the sev
  ctx.save()
  ctx.fillStyle = accent
  ctx.globalAlpha = 0.08
  ctx.fillRect(0, H * 0.70, W, H * 0.16)
  ctx.restore()

  ctx.fillStyle = accent
  ctx.strokeStyle = accent
  ctx.textAlign = 'center'

  // logo roundel
  ctx.lineWidth = 6
  ctx.beginPath(); ctx.arc(cx, H * 0.26, 170, 0, Math.PI * 2); ctx.stroke()
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(cx, H * 0.26, 152, 0, Math.PI * 2); ctx.stroke()
  ctx.font = '600 34px Fraunces, Georgia, serif'
  ctx.letterSpacing = '12px'
  ctx.fillText('HOUSE OF', cx + 6, H * 0.26 - 40)
  ctx.letterSpacing = '0px'
  ctx.font = 'italic 400 120px Fraunces, Georgia, serif'
  ctx.fillText('Malwa', cx, H * 0.26 + 62)
  ctx.font = '600 24px "Inter Variable", sans-serif'
  ctx.letterSpacing = '8px'
  ctx.fillText('RATLAM · M.P.', cx + 4, H * 0.26 + 118)
  ctx.letterSpacing = '0px'

  // product name
  const [first, ...rest] = name.split(' ')
  ctx.font = '600 150px Fraunces, Georgia, serif'
  ctx.fillText(first, cx, H * 0.53)
  ctx.font = '400 92px Fraunces, Georgia, serif'
  ctx.fillText(rest.join(' '), cx, H * 0.53 + 105)

  // size pill
  const pillW = 300, pillH = 84, py = H * 0.745
  ctx.beginPath(); ctx.roundRect(cx - pillW / 2, py, pillW, pillH, pillH / 2); ctx.fill()
  ctx.fillStyle = colour
  ctx.font = '700 44px "Inter Variable", sans-serif'
  ctx.fillText(sizeLabel, cx, py + 58)

  ctx.fillStyle = accent
  ctx.font = '500 30px "Inter Variable", sans-serif'
  ctx.fillText('Authentic Malwa namkeen', cx, H * 0.875)
  vegMark(ctx, W - 110, H * 0.11, 30)
}

export function drawBack(canvas, product, sizeLabel) {
  const ctx = canvas.getContext('2d')
  const { colour, accent, name } = product
  const W = TEX_W, H = TEX_H
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, W, H)
  sevPattern(ctx, accent, W, H)
  seals(ctx, accent)

  const pad = 96
  ctx.fillStyle = accent
  ctx.textAlign = 'left'
  ctx.font = 'italic 400 76px Fraunces, Georgia, serif'
  ctx.fillText('From Ratlam,', pad, H * 0.15)
  ctx.fillText('with love.', pad, H * 0.15 + 82)

  // info panel
  const top = H * 0.27, panelH = H * 0.5
  ctx.fillStyle = 'rgba(255,255,255,0.86)'
  ctx.beginPath(); ctx.roundRect(pad - 24, top, W - 2 * pad + 48, panelH, 28); ctx.fill()

  ctx.fillStyle = '#1f1a15'
  ctx.font = '700 34px "Inter Variable", sans-serif'
  ctx.fillText(name.toUpperCase(), pad, top + 64)
  ctx.font = '400 26px "Inter Variable", sans-serif'
  wrap(ctx, 'Ingredients: ' + product.ingredients, pad, top + 112, W - 2 * pad, 36)

  const rows = [
    ['Nutrition (per 100 g)', ''],
    ['Energy', '560 kcal'], ['Protein', '18 g'], ['Carbohydrate', '42 g'], ['Fat', '36 g'], ['Sodium', '780 mg'],
  ]
  let y = top + 300
  rows.forEach(([k, v], i) => {
    ctx.font = (i === 0 ? '700 ' : '400 ') + '26px "Inter Variable", sans-serif'
    ctx.fillText(k, pad, y)
    ctx.textAlign = 'right'; ctx.fillText(v, W - pad, y); ctx.textAlign = 'left'
    ctx.fillStyle = 'rgba(31,26,21,.2)'; ctx.fillRect(pad, y + 14, W - 2 * pad, 2); ctx.fillStyle = '#1f1a15'
    y += 50
  })
  ctx.font = '400 22px "Inter Variable", sans-serif'
  ctx.fillText(`Net weight ${sizeLabel} · Best before ${product.shelfLifeDays} days from manufacture`, pad, y + 20)
  ctx.fillText('FSSAI Lic. No. __________ · Sample values for the demo', pad, y + 54)

  // barcode
  const bx = W - pad - 260, by = H * 0.81
  ctx.fillStyle = '#fff'; ctx.fillRect(bx - 16, by - 16, 292, 150)
  ctx.fillStyle = '#1f1a15'
  let x = bx
  for (let i = 0; x < bx + 260; i++) { const w = [3, 6, 2, 4][(i * 7) % 4]; if (i % 2 === 0) ctx.fillRect(x, by, w, 100); x += w }
  ctx.font = '400 20px "Inter Variable", sans-serif'
  ctx.fillText('8 901234 567890', bx + 40, by + 126)
  vegMark(ctx, pad + 30, H * 0.85, 34)
  ctx.fillStyle = accent
  ctx.font = '600 28px "Inter Variable", sans-serif'
  ctx.fillText('100% vegetarian', pad + 84, H * 0.85 + 10)
}

function wrap(ctx, text, x, y, maxW, lh) {
  let line = ''
  for (const word of text.split(' ')) {
    const test = line ? line + ' ' + word : word
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = word; y += lh } else line = test
  }
  ctx.fillText(line, x, y)
}
