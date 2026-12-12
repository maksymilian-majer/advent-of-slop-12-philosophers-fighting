export const dark = '#0c0920'
export const white = '#fffcd9'
export const gold = '#ffcb41'
export const cyan = '#5cf9ff'
export const colors = ['#ff388c', cyan, '#51ffa2', gold, '#ff6318', '#bc88ff']
export const tau = Math.PI * 2
export const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function brushes(c: CanvasRenderingContext2D) {
  function box(color: string, x: number, y: number, w: number, h = w) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function poly(color: string, edge: number, ...points: number[]) {
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!)
    c.closePath()
    if (edge) {
      c.lineJoin = 'round'
      c.lineWidth = edge * 2
      c.strokeStyle = dark
      c.stroke()
    }
    c.fillStyle = color
    c.fill()
  }
  function oval(color: string, x: number, y: number, rx: number, ry = rx, width = 0) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, tau)
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function glint(color: string, x: number, y: number, r: number) {
    poly(color, 0, x-r,y, x-1,y-1, x,y-r*1.4, x+1,y-1, x+r,y, x+1,y+1, x,y+r*1.4, x-1,y+1)
  }
  function aura(color: string, x: number, y: number, r: number) {
    if (r <= 0) return
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, color)
    light.addColorStop(1, color + '00')
    c.fillStyle = light
    c.fillRect(x-r,y-r,2*r,2*r)
  }
  return { c, box, poly, oval, glint, aura }
}

export type Brushes = ReturnType<typeof brushes>
