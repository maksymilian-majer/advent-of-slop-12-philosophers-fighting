import { createArena } from './art'
import { impact, signal } from './audio'
import { finishers, moves, names, t } from './fighters'
import { icon } from './logo'
import type { online, Room } from './online'

const symbol = (key: string) => 'ZX'.includes(key) ? key :
  `<i style="rotate:${'↑→↓←'.indexOf(key)*90}deg">${icon('arrow')}</i>`
const pad = (keys: string) => [...keys].map(key =>
  `<button data-key="${key}" aria-label="${key}">${symbol(key)}</button>`).join('')
const seconds = (ms: number, precision = 2) => (Math.max(0,ms)/1000).toFixed(precision).replace('.', t(',', '.'))

export function fight(app: HTMLElement, left: number, room?: Room, link?: ReturnType<typeof online>) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = room?.start ?? performance.now() + 3000
  const right = room?.rival?.fighter ?? (left + 1 + Math.floor(Math.random()*5)) % 6
  const combo = moves[left]!
  const cpuSteps: number[] = []
  if (!room) {
    // Favor faster rounds and vary the rhythm without shifting the finish.
    const duration = 2000 + 1000 * Math.random() ** 2
    for (let i = 1; i < combo.length; i++) {
      const jitter = (Math.random() - .5) * .4
      cpuSteps.push(duration * (i + jitter) / combo.length)
    }
    cpuSteps.push(duration)
  }
  let mine = 0, theirs = 0
  let myTime: number | null = null, theirTime: number | null = null
  let winner: Room['winner'] = null
  let message = '', countdown = 4, blocked = 0, finishAt = 0, frame = 0
  let done = false, strikes = 0
  let lastKey: HTMLElement | null = null

  app.innerHTML = `
    <div class="scene">
      <canvas></canvas>
      <div class="hud"></div>
      <div class="shout"></div>
    </div>
    <div class="console">
      <div class="arrows">${pad('↑←↓→')}</div>
      <div class="track">
        <p></p><div class="combo">${[...combo].map(c => `<span aria-label="${c}">${symbol(c)}</span>`).join('')}</div>
      </div>
      <div class="punch">${pad('ZX')}</div>
    </div>`

  const arena = createArena(app.querySelector('canvas')!)
  const hud = app.querySelector<HTMLElement>('.hud')!
  const shout = app.querySelector<HTMLElement>('.shout')!
  const panel = app.querySelector<HTMLElement>('.console')!
  const tip = panel.querySelector('p')!
  const slots = [...panel.querySelectorAll('span')]
  const keys = [...panel.querySelectorAll<HTMLButtonElement>('button')]
  for (const btn of keys) {
    btn.onpointerdown = e => {
      if (e.button === 0) press(btn.dataset.key!)
    }
    btn.onclick = e => {
      if (!e.detail) press(btn.dataset.key!)
    }
  }

  const other = () => link ? t('Rywal', 'Rival') : 'CPU'

  function drawHUD() {
    const meter = (id: number, side: string) => `<div class="meter">
      <img src="./art/${id}.webp" alt="">
      <div><p><b>${side}</b> ${names()[id]}</p><div class="bars">${'<i></i>'.repeat(6)}</div></div>
    </div>`
    hud.innerHTML = meter(left, t('Ty','You')) + '<time></time>' + meter(right, other())
    updateSteps()
  }

  function updateSteps() {
    hud.querySelectorAll('.bars i').forEach((el,i) => el.classList.toggle('fill', i < mine || i >= 6 && i < 6 + theirs))
    slots.forEach((slot,i) => slot.className = i < mine ? 'hit' : i === mine ? 'now' : '')
  }

  function announce() {
    const win = winner === 'me'
    shout.className = winner ? 'shout finish' : 'shout'
    if (winner) {
      const id = win ? left : right
      const move = winner === 'draw' ? '' : `${names()[id]} · ${finishers()[id]}`
      if (!done) panel.textContent = winner !== 'draw' && strikes ? t('FATALIZM!', 'FATALISM!') : move
      if (strikes < 2) {
        shout.textContent = ''
        return
      }
      const title = winner === 'draw' ? t('Remis','Draw') : win ? t('Wygrywasz!', 'You win!') : t('Przegrywasz', 'You lose')
      shout.innerHTML = `<strong>${title}</strong><p>${move}</p>`
    } else {
      shout.textContent = countdown > 0 ? String(countdown) : countdown === 0 ? t('Walcz!', 'Fight!') : ''
    }
  }

  function result() {
    const time = (ms: number | null, count: number) => ms !== null ? seconds(ms,3) + ' s' : count + '/6'
    const ready = room?.rival?.ready
    const action = room?.me.ready ? t('Czekasz na rywala…', 'Waiting for opponent…') : t('Rewanż', 'Rematch')
    panel.className = 'console result'
    panel.innerHTML = `
      <div class="times">${t('Ty','You')} <b>${time(myTime,mine)}</b> · ${other()} <b>${time(theirTime,theirs)}</b></div>
      <div class="options">
        <button id="start" class="primary" ${room?.me.ready ? 'disabled' : ''}>${action}</button>
        <button id="menu" class="back">${t('Wybór postaci','Select fighter')}</button>
      </div>
      ${ready ? `<div>${t('Rywal gotowy', 'Opponent ready')}</div>` : ''}`
  }

  function finish(outcome: Room['winner']) {
    winner = outcome
    finishAt = performance.now()
    announce()
    signal(48,55,60,67)
    panel.classList.remove('locked')
    panel.classList.add('finishing')
  }

  function cpu(elapsed: number) {
    while (theirs < combo.length && elapsed >= cpuSteps[theirs]!) {
      theirs++
      updateSteps()
      if (theirs === combo.length) {
        theirTime = cpuSteps[theirs-1]!
        finish('rival')
      }
    }
  }

  function press(key: string) {
    if (winner || myTime !== null) return
    const now = performance.now()
    if (now < start || now < blocked) return
    if (!room) cpu(now - start)
    if (winner) return
    lastKey?.classList.remove('pressed')
    lastKey = keys.find(button => button.dataset.key === key)!
    lastKey.classList.add('pressed')
    const hit = lastKey
    setTimeout(() => hit.classList.remove('pressed'), 110)
    if (key !== combo[mine]) {
      blocked = now + 350
      signal(42,34)
      return
    }
    signal([60,62,65,67,69,72][mine]!)
    mine++
    updateSteps()
    if (link) link.progress(mine,mine === combo.length)
    else if (mine === combo.length) {
      myTime = now - start
      finish('me')
    }
  }

  function render(now: number) {
    const elapsed = now - start
    if (!room && !winner) cpu(elapsed)
    const finishTime = winner ? now - finishAt : 0
    if (winner && strikes < 2 && finishTime >= (strikes ? 1350 : 850)) {
      impact()
      strikes++
      announce()
    }
    const time = winner === 'rival' ? theirTime! : myTime ?? elapsed
    const timer = hud.querySelector('time')!
    const label = seconds(time)
    if (timer.textContent !== label) timer.textContent = label
    if (!winner) {
      const count = elapsed > 620 ? -1 : Math.max(0,Math.min(3,Math.ceil(-elapsed / 1000)))
      if (count !== countdown) {
        countdown = count
        announce()
        if (count > 0) signal(60)
        if (!count) signal(72,79)
      }
      const locked = now < blocked
      const next = locked ? t('Błąd! Blokada 0,35 s', 'Miss! Locked for 0.35 s')
        : myTime !== null ? t('Sprawdzanie czasu…','Checking times…')
        : countdown > 0 ? t('Po sygnale wyprzedź rywala!', 'On “Fight!”, beat your rival to the combo')
        : t('Wciskaj kolejno od lewej', 'Press in order from the left')
      if (message !== next) {
        message = tip.textContent = next
        panel.classList.toggle('locked', locked)
      }
    }
    arena.render({
      time: reduced ? 0 : now, left, right,
      leftProgress: reduced ? 0 : mine/6, rightProgress: reduced ? 0 : theirs/6,
      winner:winner === 'me' ? 'left' : winner === 'rival' ? 'right' : null,
      finishTime: reduced ? (strikes ? 2700 : 0) : Math.max(0, Math.min(2700, finishTime)),
    })
    if (winner && finishTime > 2600) {
      done = true
      signal(...(winner === 'me' ? [69,72,76,81] : [60,58,53]))
      result()
      return
    }
    frame = requestAnimationFrame(render)
  }

  drawHUD()
  render(performance.now())
  return {
    press, start,
    stop: () => cancelAnimationFrame(frame),
    finished: () => done,
    translate() {
      drawHUD()
      announce()
      if (done) {
        hud.querySelector('time')!.textContent = seconds(winner === 'rival' ? theirTime! : myTime!)
        result()
      }
    },
    sync(next: Room) {
      room = next
      mine = next.me.progress
      theirs = next.rival!.progress
      myTime = next.me.time
      theirTime = next.rival!.time
      updateSteps()
      if (!winner && next.winner) finish(next.winner)
      if (done) result()
    },
  }
}
