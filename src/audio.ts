let ctx: AudioContext | undefined
let beat = 0
let next = 0
let playing = false

function note(pitch: number, length: number, volume: number, type: OscillatorType, delay = 0) {
  if (!ctx || !playing || document.hidden) return
  const at = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(volume, at + .005)
  env.gain.exponentialRampToValueAtTime(.0001, at + length)
  osc.connect(env).connect(ctx.destination)
  osc.start(at)
  osc.stop(at + length)
}

function music() {
  if (!ctx || !playing || document.hidden) return
  next = Math.max(next, ctx.currentTime)
  while (next < ctx.currentTime + .12) {
    const t = next - ctx.currentTime
    const root = [38, 34, 41, 33, 38, 36, 34, 33][Math.floor(beat / 8)]!
    const third = root === 38 ? 3 : 4
    if (beat % 2 === 0) note(root, .31, .06, 'triangle', t)
    if (beat % 4 === 2) note(root + 12, .09, .018, 'sawtooth', t)
    if (beat % 8 !== 6) {
      const interval = [0, 7, 12, 7, 12 + third, 12, 7, third][beat % 8]!
      note(root + interval + 12, .22, .012, 'square', t)
    }
    beat = (beat + 1) % 64
    next += .144
  }
}

setInterval(music, 60)

export function sound(enabled: boolean) {
  playing = enabled
  if (enabled && window.AudioContext) {
    ctx ??= new AudioContext()
    if (ctx.state !== 'running') void ctx.resume()
  } else if (ctx) void ctx.suspend()
}

export function signal(...pitches: number[]) {
  pitches.forEach((pitch, i) => note(pitch, .29, .05, 'square', i * .082))
}

export function impact() {
  for (let i = 0; i < 7; i++) note(38 - i * 2, .38, .08, 'sawtooth', i * .042)
}
