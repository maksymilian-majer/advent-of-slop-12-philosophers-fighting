import { brushes, clamp, colors, dark, gold, white } from './art/ink'
import { spirits } from './art/spirits'
import { finale } from './art/finale'

type Frame = {
  time: number
  left: number
  right: number
  leftProgress: number
  rightProgress: number
  winner: 'left' | 'right' | null
  finishTime: number
}

const { round, sin, cos } = Math

export function createArena(canvas: HTMLCanvasElement) {
  const b = brushes(canvas.getContext('2d')!)
  const { c, box, poly, aura, oval, glint } = b
  canvas.style.imageRendering = 'pixelated'
  const players = [
    { side: 'left' as const, dir: 1, progress: 0, last: -1000 },
    { side: 'right' as const, dir: -1, progress: 0, last: -1000 },
  ]

  function render(frame: Frame) {
    const { winner, finishTime, time } = frame
    const t = time / 1000
    // Give each pair of wings enough room even on a portrait screen.
    if (!canvas.clientWidth || !canvas.clientHeight) return
    const aspect = canvas.clientWidth / canvas.clientHeight
    const w = Math.max(284, round(240*aspect))
    const height = round(w / aspect)
    const floor = round(height*.88)
    if (canvas.height !== height) canvas.height = height
    if (canvas.width !== w) canvas.width = w
    c.clearRect(0,0,w,height)
    const inset = round(w*.255)
    const span = w - 2*inset
    const f = winner ? finishTime / 1000 : 0
    const charge = clamp(f*2.7)*clamp((1-f)*3)
    const impact = clamp((f-.83)/.52)
    const shake = 5*sin(impact*Math.PI)**2
    c.save()
    c.translate(round(shake*sin(90*t)),round(shake*cos(121*t)))
    if (winner) {
      c.globalAlpha = clamp(f*4)*clamp((2.55-f)*1.8)*.72
      box(dark,-8,-8,w+16,height+16)
      c.globalAlpha = 1
    }
    for (let i=0;i<32;i++) {
      const y = floor-(time*.018+i*37)%175
      const x = (w+i*191+15*sin(t+i))%w
      box(i%2 ? gold : '#ff764e',x,y,i%4 ? 1 : 2)
    }
    for (const p of players) {
      const progress = frame[`${p.side}Progress`]
      if (progress > p.progress) p.last = time
      if (progress < p.progress || winner) p.last = -1000
      p.progress = progress
    }
    for (const [i,p] of players.entries()) {
      const id = frame[p.side]
      const color = colors[id]!
      const win = winner === p.side
      const lose = !!winner && !win
      if (lose && impact === 1) continue
      const age = time-p.last
      const hit = clamp((time-players[1-i]!.last-155)/190)
      const recoil = sin(hit*Math.PI)
      const cast = Math.max(win ? charge : 0, sin(clamp(age/230)*Math.PI))
      c.save()
      c.translate(i ? w-inset : inset, floor)
      c.scale(p.dir,1)
      oval('#06061db0',0,0,42,6)
      const hover = id === 2 || id === 3 ? 0 : 5 + 4*sin(4*t+i*2)
      c.translate(round(cast*10-recoil*8),-round(95+hover+cast*4))
      c.rotate(cast*.075-recoil*.14)
      aura(color,0,58,43+p.progress*10+cast*12)
      if (lose && impact) {
        c.translate(0,95*impact)
        c.scale(1-impact*.7,1-impact)
        c.globalAlpha = 1-impact
      }
      spirits[id]!(b, t+i, cast)
      if (hit>0 && hit<1) {
        const color = colors[frame[players[1-i]!.side]]!
        glint(white,15,51,24*recoil)
        for (let j=0;j<12;j++) {
          const a = j*7
          box(color,15+42*hit*cos(a),51+42*hit*sin(a),3*recoil)
        }
      }
      c.restore()
    }
    for (const p of players) {
      const flight = (time-p.last)/155
      if (flight<0 || flight>=1) continue
      const x = round(43+(span-65)*flight)
      const color = colors[frame[p.side]]!
      c.save()
      c.translate(p.dir>0 ? inset : w-inset,floor-50)
      c.scale(p.dir,1)
      aura(color,x,0,22)
      poly(color,1,x-25,0, x,-6, x+8,0, x,6)
      poly(white,0,x-19,0, x,-4, x+7,0, x,4)
      c.restore()
    }
    if (winner) {
      c.translate(winner === 'left' ? inset : w-inset, floor)
      finale(b,frame[winner],span,f,winner === 'left' ? 1 : -1)
    }
    c.restore()
  }
  return { render }
}
