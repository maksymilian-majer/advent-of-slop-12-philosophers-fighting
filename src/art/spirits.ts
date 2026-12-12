import { cyan, dark, gold, white, tau, type Brushes } from './ink'

const { sin, cos } = Math
const scarlet = '#ec2046'
const violet = '#762fce'
const jade = '#39ed9e'
const orange = '#ff731e'
const blue = '#1566ce'
const steel = '#544c83'
const purple = '#331c65'

function mask({ c, poly, oval, glint, box }: Brushes, t: number, cast: number) {
  // Mobile of shards, each hanging from its own pivot.
  for (let i = 0; i < 10; i++) {
    const a = i*tau/10 + t*.55
    const r = 34 + sin(3*t+i)*4 + 8*cast
    c.save()
    c.translate(cos(a)*r, 47+sin(a)*(r+4))
    c.rotate(a+t)
    const color = [gold, violet, cyan, scarlet][i%4]!
    poly(color, 2, -8,4, 0,-10, 6,4)
    poly(white, 0, -8,4, 0,-10, -3,2)
    c.restore()
  }
  c.translate(3*cast,0)
  c.rotate(-.08+.08*sin(4*t))
  poly('#d71673', 3, -29,24, -12,29, 1,11, 12,24, 33,17, 22,58, 4,79, -20,65)
  poly(scarlet, 0, -29,24, -12,29, 1,11, 8,35, -13,49, -19,61)
  poly('#ff7089',0, -29,24, -11,32, -19,33, -22,48)
  poly(gold, 1, -12,29, 1,11, 12,24, 33,17, 10,34, 3,48, 1,29)
  poly(cyan, 1, 33,17, 22,58, 4,79, 10,34)
  poly(blue, 0, 32,19, 22,58, 6,75, 15,53)
  poly(purple, 0, -20,56, 4,79, -20,65)
  oval(dark,-7,42,12,13)
  oval(white,-7,42,10,10+cast*2)
  oval(cyan,-4,41,7)
  oval(dark,-2,41,4)
  box(white,-3,38,2)
  poly(white, 2, 12,39, 28,30, 21,47, 13,47)
  box(dark,18,37,5,8)
  poly(gold, 1, 8,35, 14,52, 4,53)
  poly(white, 2, -16,51, 2,59, 21,53, 12,63, 2,67, -8,62)
  for (let i=-1;i<=1;i++) box(dark,2+i*6,59,1,6-Math.abs(i))
  glint(white,0,20,5)
}

function owl({ c, poly, box, oval }: Brushes, t: number, cast: number) {
  const flap = sin(t*6)*.3 - cast*.75
  for (const side of [-1,1]) {
    c.save()
    c.translate(side*12,43)
    c.scale(side,1)
    c.rotate(flap)
    for (let i=4; i>=0; i--) {
      c.rotate(-.18)
      poly(blue,2, 0,5, 37,15, 44,36, 16,27)
      poly(cyan,0, 5,7, 37,15, 41,29, 34,19)
      poly(purple,0, 18,23, 37,25, 44,36)
    }
    poly(gold,2, -4,0, 25,-3, 37,4, 11,7, 1,18)
    poly(white,0, -3,0, 25,-3, 31,1, 20,0)
    c.restore()
    for (let i=0;i<3;i++) {
      const x = side*11+4*i
      poly(gold,1.5, x-3,72, x+3,72, x+6,84, x,80)
    }
  }
  poly('#19295b',2, -22,41, 22,41, 16,70, 0,82, -16,70)
  for (let i=0;i<3;i++) {
    const y = 52+i*7
    poly(i===1 ? gold : blue,1, -15,y, 0,y+6, 16,y, 0,y+12)
    poly(cyan,0, -15,y, 0,y+6, 16,y, 0,y+8)
  }
  c.translate(3+cast*4,-cast*4)
  poly(blue,2, -31,5, -12,17, 0,12, 16,17, 30,5, 25,33, 22,48, 0,58, -22,48)
  poly(cyan,0,-31,5, -12,17, 0,12, 16,17, 30,5, 21,23, 0,19, -23,23)
  for (const side of [-1,1,0]) {
    const x = 14*side
    const y = side ? 37 : 21
    const r = side ? 14 : 9
    oval(dark,x,y,r+2)
    oval(gold,x,y,r)
    oval(orange,x,y+1,r-1)
    oval(dark,x,y,r-2)
    oval(cyan,x+1,y,r-4+cast)
    oval(white,x+1,y,r-6+cast)
    box(dark,x+1,y-4,3,8)
    box(white,x,y-4,2)
    if (side) poly(gold,1, 3*side,35, 27*side,19, 25*side,27, 8*side,37)
  }
  poly(gold,1, -5,46, 1,39, 8,46, 2,57)
  poly(orange,0,1,40,8,46,2,57)
}

function golem({ c, box, poly, oval }: Brushes, t: number, cast: number) {
  // Stacked oak drawers held together by brass fittings.
  function block(x: number, y: number, w: number, h: number) {
    box(dark,x-2,y-2,w+4,h+4)
    box('#763947',x,y,w,h)
    box('#c25928',x+6,y,w-6,h)
    box('#ed9035',x+6,y,w-6,4)
    box('#ffda79',x,y,w,1)
    box('#ffbb48',x+6,y,1,h)
    box('#893326',x+9,y+6,w-12,h-8)
    box('#cc6230',x+10,y+7,w-14,h-10)
    box(dark,x+w/2,y+h/2,7,4)
    box(gold,x+w/2,y+h/2,6,2)
  }
  for (const side of [-1,1]) {
    const x = 14*side
    block(x-9,66,17,22)
    block(x-10,81,24,14)
    box(jade,x-4,79,12,2)
  }
  c.translate(0,2*sin(t*4))
  block(-23,39,46,17)
  block(-21,58,42,16)
  for (const side of [1,-1]) {
    c.save()
    c.translate(side*28+cast*15,42-10*cast)
    c.rotate(-side*.2-cast*.6)
    block(-12,-7,23,19)
    box(jade,-7,13,16,6)
    block(-11,20,26,21)
    for (let i=0;i<3;i++) box(dark,6*i-1,34,2,7)
    c.restore()
  }
  c.translate(3+cast*3,0)
  poly('#0c8063',2, -22,26, -19,14, -7,5, 6,5, 19,14, 22,26)
  poly(jade,0,-19,16, -8,6, 6,6, -7,10)
  box(gold,-25,19,49,6)
  box(dark,-20,24,42,16)
  box('#13856d',-16,35,34,4)
  box(jade,-16,35,34,1)
  for (const side of [-1,1]) {
    oval(jade,side*9+2,29,6,4)
    box(white,side*9,27,5,3)
    poly(gold,1, side*2,28, side*22,19, side*22,24, side*5,30)
  }
}

function sentinel({ c, poly, box, oval }: Brushes, t: number, cast: number) {
  const marble = '#deceac'
  const shade = '#887889'
  const wind = sin(t*5)*4
  poly('#841646',2, -15,34, 3,42, -4,83, -23,93, -20,84, -49,85+wind, -34,58)
  poly(scarlet,0,-15,34, -8,48, -22,66, -49,85+wind, -31,52)
  poly('#ff7463',0,-15,34, -30,59, -42,71+wind, -31,52)
  for (const side of [-1,1]) {
    const x = side*11
    poly(shade,2, x-6,64, x+7,64, x+6,86, x+14,91, x+14,95, x-9,95)
    box(marble,x+1,69,4,17)
    box(gold,x-7,75,14,2)
  }
  c.translate(0,sin(t*4)*2)
  poly(marble,2, -23,42, 17,38, 13,68, 0,74, -18,64)
  for (let i=0;i<5;i++) box(shade,i*5-15,47,3,18)
  box(gold,-18,61,30,4)
  c.translate(4*cast,0)
  poly('#b51343',2, -5,22, -9,12, -23,11, -32,19, -25,4, -10,-1, 10,1, 17,8, 11,17)
  poly('#ff6445',0,-32,19, -25,4, -10,-1, 10,1, -8,4, -25,9)
  oval(dark,2,29,20,19)
  poly(shade,2,-20,42, -18,20, -8,11, 8,10, 19,17, 22,27, 8,24, 5,46)
  poly(marble,0,-12,28, -10,16, -4,12, 8,10, 19,17, 22,27, 5,24)
  poly(gold,1, -20,26, -1,22, 8,25, 22,22, 23,27, 13,29, 11,42, 6,41, 5,29, -17,31)
  poly(white,0,-19,26, -1,22, 8,25, 22,22, 7,27, -2,25)
  poly(dark,0,-11,32, 4,29, 6,44, -11,40)
  poly(gold,0,-9,30, 4,33, 3,37, -5,35)
  box(white,-4,33,7,2)
  box(gold,13,31,6,3)
  poly(marble,1,-17,31, -10,29, -9,36, 1,39, 2,51, -14,45)
  c.translate(20+14*cast,60-11*cast)
  oval(dark,0,0,22,27)
  oval(gold,0,0,20,25)
  oval(orange,-2,2,18,22)
  oval(purple,0,0,16,20)
  oval(marble,0,0,14,18,1)
  poly(gold,0,-11,10, 0,-12, 11,10, 6,10, 0,-3, -6,10)
}

function phoenix({ c, poly, box, glint }: Brushes, t: number, cast: number) {
  const flap = sin(t*6)*.33+cast*.4
  // Each pair of pinions turns on its own joint.
  for (const side of [1,-1]) {
    c.save()
    c.translate(0, 49)
    c.scale(side,1)
    c.rotate(flap)
    for (let i=0;i<6;i++) {
      const length = 50-i*3
      c.rotate(.23)
      poly('#bb1240',1.5, 0,0, 25,-21, length,-46, length-3,-20, 33,-7, 36,-10, 20,3)
      poly(orange,0,0,0, 25,-21, length,-46, length-7,-23, 24,-11)
      poly(gold,0,0,0, 25,-21, length,-46, length-15,-22)
    }
    c.restore()
  }
  for (let i=0;i<5;i++) {
    const x = -17+6*i+sin(t*5+i)*8
    const end = 88+cos(i*3+t*4)*7
    poly(scarlet,1,0,43, x+7,72, x+5,end-9, x-8,end, x-1,79, x-10,69)
    poly(gold,0,0,43, x+2,71, x+1,83, x-8,end, x-1,79, x-6,68)
  }
  poly(orange,2,-19,43, -6,29, 16,34, 11,60, -3,71)
  poly(gold,0,-13,50, 0,28, 16,34, 11,60, -3,71)
  poly(white,0,-6,51, 8,41, 10,54, -3,66)
  c.translate(5*cast,-cast*6)
  poly(orange,2,-24,8, -8,14, -17,2, 5,15, 17,17, 22,27, 14,37, 1,44, -15,38, -7,30, -18,27, -6,25)
  poly(gold,0,-17,2, 5,15, 17,17, 22,27, 1,41, -11,38, 5,29)
  poly(gold,1.5,15,30, 23,25, 32,30, 30,37, 26,33, 18,35)
  poly(dark,0,-1,18, 19,24, 14,31, 7,30)
  box(white,9,24,7,3)
  glint(white,17,23,4)
}

function cogito({ c, poly, oval, glint, box }: Brushes, t: number, cast: number) {
  const silver = '#cdcfff'
  for (let i=0; i<3; i++) {
    const x = 10*sin(t*4+i*2)
    poly(violet,1,-14,46, 13,57, x,90, x-8,96, x-6,84, -13,70)
    poly(cyan,0,-6,58, 4,60, x-2,88, x-8,96, x-6,84)
  }
  oval(cyan,0,76,15+4*sin(5*t),4,1)
  for (const side of [-1,1]) {
    c.save()
    c.translate(side*26,47)
    c.scale(side,1)
    c.rotate(-.25+cast*side)
    poly(steel,2,-10,17, -8,-10, 4,-13, 14,-2, 16,23, 8,18, 4,27)
    poly(silver,0,-8,-10, 4,-13, 14,-2, 16,23, 8,0)
    box(cyan,-8,3,15,3)
    c.restore()
  }
  poly(purple,2,-24,45, 0,29, 24,45, 13,67, 0,75, -16,66)
  poly(silver,0,-24,45, 0,57, 24,45, 13,58, 0,70, -16,58)
  poly(steel,0,-24,45, -1,59, 0,70, -16,58)
  glint(cyan,0,59,7)
  c.translate(3+cast*6,28)
  oval(dark,0,0,24)
  oval(violet,0,0,22)
  oval(purple,1,2,19)
  for (let i=0;i<3;i++) {
    c.rotate(1.05)
    oval(i===1 ? cyan : silver,0,0,32,11+4*sin(3*t+i),1.5)
    const a = i*2+t*3
    oval(dark,32*cos(a),13*sin(a),4)
    oval(cyan,32*cos(a),13*sin(a),2.5)
  }
  c.rotate(-3.15)
  poly(white,2,-15,0, -6,-8, 9,-8, 19,0, 9,9, -6,8)
  oval(violet,5,0,9)
  oval(cyan,6,0,6)
  oval(dark,7,0,3,6)
  box(white,3,-4,3)
}

export const spirits = [mask, owl, golem, sentinel, phoenix, cogito]
