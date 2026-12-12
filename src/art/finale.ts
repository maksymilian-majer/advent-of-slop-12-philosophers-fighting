import { clamp, colors, cyan, dark, gold, tau, white, type Brushes } from './ink'

const { cos, sin, round } = Math
const paint = ['#ff388c', '#ffc900', '#35fbff', '#ff4500', '#ae69ff', '#63ff86']

function form({ c, poly, oval }: Brushes, f: number) {
  for (let i=0;i<30;i++) {
    c.save()
    c.rotate(i*2.4+f*(i%2 ? 1 : -1))
    const r = 30+Math.abs(sin(i))*42
    const radius = r*clamp((f-.8)*3) * (1+clamp(f-1.6))
    const color = paint[i%6]!
    poly(color,1, -6,-7, radius,-10, radius+14,0, radius/2,6)
    oval(color,radius+20,0,1+i%4)
    c.restore()
  }
  c.rotate(f*4)
  poly(gold,2,-32,23, 0,-36, 32,23)
  poly('#fa2968',1,-21,18, 0,-24, 21,18)
  oval(dark,0,3,13)
  oval(white,0,3,11)
  oval(cyan,0,3,8)
  oval(dark,0,3,4)
}

const digits = ['111101101101111', '010110010010111', '111001111100111']
function logic({ c, box, oval }: Brushes, f: number) {
  function digit(n: number, x: number, y: number, size: number, color: string) {
    for (let i=0;i<15;i++) {
      if (digits[n]![i]==='1') box(color,x+i%3*size,y+Math.floor(i/3)*size,size)
    }
  }
  for (let i=0; i<40; i++) {
    const a = i*tau/20 + (i<20 ? 1 : -1)*f*3
    const r = (i<20 ? 53 : 76)+6*sin(f*7)
    digit(i%2,r*cos(a)-3,r*sin(a)-5,2,i%3 ? cyan : white)
  }
  c.rotate(sin(f*7)*.07)
  oval(dark,0,0,42)
  oval(cyan,0,0,40,40,2)
  digit(1,-8,-31,5,white)
  box(cyan,-17,-2,34,4)
  digit(2,-8,7,5,white)
}

function furniture({ c, box, poly }: Brushes, f: number) {
  // A wardrobe closes around the spirit, then spits out one very ordinary chair.
  const wood = '#c45824'
  const shine = '#ffb547'
  const close = clamp((f-.83)*3)
  const drop = clamp((f-1.44)*4)
  c.save()
  c.translate(0,-230*(1-clamp((f-.35)/.48)**3))
  c.scale(1-drop,1-drop)
  box(dark,-41,-57,82,107)
  box(wood,-39,-55,78,100)
  box('#2f1233',-35,-48,70,90)
  poly(wood,2,-44,-50, -44,-60, 0,-70, 44,-60, 44,-50)
  box(shine,-44,-58,88,3)
  for (const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    c.translate(35,0)
    c.scale(1.7*close-.7,1)
    box(dark,-35,-49,36,93)
    box(wood,-34,-48,34,91)
    box(shine,-32,-46,30,85)
    box('#9e3b2b',-30,-44,26,81)
    box(wood,-28,-42,24,79)
    box(gold,-30,0,4,8)
    c.restore()
  }
  c.restore()
  if (drop) {
    c.translate(0,-56*sin(drop*Math.PI))
    c.scale(drop,drop)
    for (const x of [-18,9]) {
      box(dark,x,22,10,26)
      box(wood,x+2,22,6,24)
      box(shine,x+2,22,2,24)
    }
    box(dark,-19,-18,10,42)
    box(wood,-17,-16,6,37)
    box(dark,-23,14,47,12)
    box(wood,-21,16,43,8)
    box(shine,-21,16,43,3)
    box(gold,-16,-11,4,3)
  }
}

function cave({ c, poly, oval, box }: Brushes, f: number) {
  const pulse = 1+sin(f*13)*.05
  c.scale(pulse,pulse)
  oval(dark,0,0,59)
  oval(gold,0,0,61,61,3)
  for (let i=0;i<22;i++) {
    c.save()
    c.rotate(i*tau/22+f*.4)
    poly(gold,0,54,-8, 78+10*sin(i+f*10),0, 60,3)
    poly('#3b2762',0,54,-8, 49,0, 34+9*sin(i+f*6),9, 59,6)
    c.restore()
  }
  for (const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    poly(gold,0, 2,1, 21,-5, 12,5, 5,5)
    box(white,7,1,5,2)
    c.restore()
  }
}

function recurrence({ c, poly, oval, glint }: Brushes, f: number) {
  oval('#671443',0,0,54)
  oval(gold,0,0,52,52,2)
  for (let i=0;i<36;i++) {
    c.save()
    c.rotate(i*tau/36-f*2)
    const r = 72+17*sin(i*7+f*10)
    poly('#ff3509',0, 53,-8, r,-24, 66,-12, 72,-5, 53,5)
    poly(gold,0, 52,-8, r-7,-16, 61,-7, 53,4)
    if(i%3===0) glint(white,r,-20,4)
    c.restore()
  }
  for (let i=0;i<12;i++) {
    c.rotate(tau/12)
    poly(gold,0, 48,-3, 48,3, 37,0)
  }
  c.rotate(-f*13)
  poly(white,1, -4,0, 0,-41, 4,0, 0,11)
  c.rotate(f*11)
  poly(gold,1, -4,0, 0,-26, 4,0, 0,8)
  oval(white,0,0,4)
}

function doubt({ c, box, poly, glint }: Brushes, f: number) {
  const y = 110*clamp((f-.83)/.52)-60
  for (let i=-5;i<=5;i++) {
    box('#7963c0',i*11,-55,1,y+60)
    if (i*11<y) box('#7963c0',-55,i*11,110,1)
  }
  box(cyan,-60,y-2,120,4)
  box(white,-68,y-1,136,2)
  glint(white,58*sin(f*24),y,11)
  const known = f>1.55
  c.translate(0,-8)
  const shape = known
    ? [-8,-32, 8,-32, 5,13, -5,13]
    : [-21,-18, -10,-30, 12,-30, 22,-20, 22,-5, 6,5, 6,12, -6,12, -6,0, 10,-11, 10,-17, 5,-20, -6,-20, -10,-15, -10,-10, -21,-10]
  poly(known ? gold : white,3,...shape)
  box(dark,-9,16,18)
  box(known ? gold : white,-6,19,12)
}

const transformations = [form, logic, furniture, cave, recurrence, doubt]

export function finale(b: Brushes, id: number, span: number, f: number, direction: number) {
  const { c, aura, poly, glint, box, oval } = b
  const color = colors[id]!
  const travel = clamp((f-.32)/.51)
  const hit = clamp((f-.83)/.52)
  const fade = clamp((2.6-f)/.6)
  c.translate(0,-50)
  if (f<1.2) {
    c.save()
    c.scale(direction,1)
    const x = 33+(span-33)*travel
    const power = clamp(f*3)*clamp((1.2-f)*3)
    for (let i=0;i<6;i++) {
      const dy = (i-2.5)*5*power
      const end = (i-2.5)*11*travel*power
      poly(id===0 ? paint[i]! : color,0, 26,dy, x,end, x,end+5*power, 26,dy+5*power)
    }
    aura(color,x,0,50*power)
    glint(white,x,0,32*power)
    c.restore()
  }
  // Keep the fraction and question mark legible on either side.
  c.translate(direction*span,0)
  if (hit>0 && hit<1) {
    const r = Math.sqrt(hit)*106
    c.globalAlpha = 1-hit
    oval(white,0,0,r,r,5)
    oval(color,0,0,r*.8,r*.8,3)
    aura(white,0,0,116*(1-hit))
    c.globalAlpha = 1
  }
  if (id===2 || hit>0) {
    c.save()
    if (id!==2) {
      const scale = clamp(hit*2.5)*fade
      c.scale(scale,scale)
    }
    transformations[id]!(b,f)
    c.restore()
  }
  if (!hit || !fade) return
  const burst = clamp((f-.83)/1.52)
  for (let i=0;i<85;i++) {
    const a = i*2.4
    const r = (36+Math.abs(sin(i*167))*145)*Math.sqrt(burst)
    const x = round(cos(a)*r)
    const y = round(sin(a)*r+130*burst*burst)
    if (y>53) continue
    const size = (1+i%4)*fade
    if (i%6===0) glint(white,x,y,size*2)
    else box(id===0 ? paint[i%6]! : i%2 ? color : white,x,y,size)
  }
}
