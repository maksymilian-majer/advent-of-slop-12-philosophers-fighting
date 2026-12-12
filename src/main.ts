import './style.css'
import { icon, logo } from './logo'
import { sound, signal } from './audio'
import { pl, t, language, names, finishers, fullNames } from './fighters'
import { online, type Room } from './online'
import { fight } from './battle'

const app = document.querySelector('main')!
const header = document.querySelector('header')!
const dialog = document.querySelector('dialog')!
let selected = 0
let versus = false
let muted = false
let link: ReturnType<typeof online> | undefined
let room: Room | undefined
let game: ReturnType<typeof fight> | undefined

function toolbar() {
  const leaveTitle = room ? t('Opuść pokój','Leave room') : t('Wybór postaci','Select fighter')
  const title = muted ? t('Włącz dźwięk', 'Enable sound') : t('Wycisz', 'Mute')
  header.innerHTML = `
    <button id="sound" aria-label="${title}" title="${title}">${icon(muted ? 'mute' : 'sound')}</button>
    <button id="lang" title="${t('English','Polski')}" aria-label="${t('English','Polski')}"><i class="${t('gb','pl')}"></i></button>
    ${!game ? `<button id="help" title="${t('Jak grać?', 'How to play')}" aria-label="${t('Jak grać?', 'How to play')}">?</button>` : `<button id="leave" aria-label="${leaveTitle}" title="${leaveTitle}">×</button>`}`
}

function help() {
  dialog.innerHTML = `<h2>MORAL KOMBAT</h2>
    <p>${t('Wybierz filozofa. Jego idea stanie do walki z ideą rywala. Graj solo z komputerem albo stwórz pokój i wyślij znajomemu link.', 'Pick a philosopher. Their idea will face your rival’s in the arena. Play solo against the CPU or create a room and send a friend the link.')}</p>
    <p>${t('Po odliczaniu wciśnij kolejno sześć klawiszy od lewej. Użyj strzałek, Z i X lub przycisków na ekranie. Złoty znak to twój następny ruch.', 'After the countdown, enter six moves from left to right. Use the arrow keys, Z and X or the on-screen buttons. Gold marks your next move.')}</p>
    <p>${t('Pomyłka blokuje ruch na 0,35 s. Ukończ kombinację przed rywalem, a twój filozof wygra pojedynek. FATALIZM!', 'A mistake locks your moves for 0.35 s. Complete your combo first to win the duel. FATALISM!')}</p>
    <button id="close" class="primary">OK</button>`
  dialog.showModal()
}

function lobby() {
  const {status, me, rival, error} = room!
  if (status === 'connecting') return `<div class="status">${t('Łączenie…','Connecting…')}</div>`
  if (status === 'error') {
    const reason = {
      invalid: t('Błędny link do pokoju.', 'Invalid invitation link.'),
      expired: t('Pokój już nie istnieje.', 'This room no longer exists.'),
      full: t('Ten pokój jest pełny.', 'This room is full.'),
      unavailable: t('Nie udało się połączyć z serwerem.', 'Could not reach the server.'),
      disconnected: t('Utracono połączenie z graczem.', 'Lost connection to the other player.'),
      unsupported: t('Ta przeglądarka nie obsługuje WebRTC.', 'This browser does not support WebRTC.'),
      '': '',
    }[error]
    return `<div class="status">${reason}</div>`
  }
  const invite = !rival ? `<button class="primary" id="invite">${t('Kopiuj link', 'Copy invite link')}</button>` : ''
  const ready = me.ready ? t('Czekasz na rywala…', 'Waiting for opponent…') : t('Gotowość', 'Ready')
  const description = rival
    ? `${t('Rywal', 'Rival')} · ${names()[rival.fighter]} · ${rival.ready ? t('Gotowy', 'Ready') : t('Wybiera…', 'Choosing…')}`
    : t('Zaproś drugiego gracza', 'Invite a second player')
  return `<div class="status">${description}</div>${invite}
    ${rival ? `<button class="primary" id="start" ${me.ready ? 'disabled' : ''}>${ready}</button>` : ''}`
}

function menu() {
  game?.stop()
  game = undefined
  toolbar()
  app.className = 'select' + (room ? ' lobby' : '')
  app.innerHTML = `
    ${logo()}
    <h2 class="banner">${t('Wybierz filozofa', 'Choose your philosopher')}</h2>
    <div class="roster">${names().map((name,i) => `
      <button data-pick="${i}" title="${fullNames[i] || name} · ${finishers()[i]}" aria-pressed="${i === selected}" ${room?.me.ready ? 'disabled' : ''}>
        <img src="./art/${i}.webp" draggable="false" alt="">
        <span>${name}</span><b aria-hidden="true">1P</b>
        ${room?.rival?.fighter === i ? '<b class="rival">2P</b>' : ''}
      </button>`).join('')}
    </div>
    ${room ? lobby() + `<button class="back" id="leave">${t('Opuść pokój', 'Leave room')}</button>`
      : `<div class="modes">
        <button id="solo" aria-pressed="${!versus}">${icon('solo')} Solo</button>
        <button id="online" aria-pressed="${versus}">${icon('pair')} ${t('Dla dwóch','Two players')}</button>
      </div>
      <button class="primary" id="start">${versus ? t('Utwórz pokój','Create room') : t('Walcz', 'Fight')}</button>`}
  `
}

function startRound() {
  dialog.close()
  app.className = 'battle'
  game?.stop()
  game = fight(app, selected, room, link)
  toolbar()
}

function connect() {
  versus = true
  const joining = location.hash.startsWith('#room=')
  link = online(next => {
    room = next
    selected = next.me.fighter
    if (next.status !== 'connected' || next.start === null) return menu()
    if (!next.winner && game?.start !== next.start) startRound()
    if (game) game.sync(next)
    else menu()
  })
  if (!joining) link.choose(selected)
}

function start() {
  if (game && !game.finished()) return
  signal(65,72,77)
  if (link) link.ready()
  else if (versus) connect()
  else startRound()
}

function pick(i: number) {
  if (room?.me.ready) return
  signal(58 + i * 2)
  selected = i
  if (link) link.choose(i)
  else app.querySelectorAll('[data-pick]').forEach((el,k) => el.setAttribute('aria-pressed', String(i === k)))
}

async function invite(button: HTMLButtonElement) {
  const address = room!.invite
  try {
    await navigator.clipboard.writeText(address)
    button.textContent = t('Link skopiowany', 'Link copied')
    setTimeout(() => button.textContent = t('Kopiuj link', 'Copy invite link'), 1800)
  } catch {
    const input = document.createElement('input')
    input.readOnly = true
    input.value = address
    button.replaceWith(input)
    input.select()
  }
}

function leave() {
  link?.close()
  room = link = undefined
  versus = false
  menu()
}

document.addEventListener('touchend', e => {
  if (!muted && (e.target as Element).closest('button:not(#sound)')) sound(true)
})

document.addEventListener('click', e => {
  const button = (e.target as Element).closest('button')
  if (!button) return
  if (button.id === 'sound') {
    muted = !muted
    toolbar()
  }
  sound(!muted)
  if (button.dataset.pick) {
    if (e.detail) button.blur()
    return pick(Number(button.dataset.pick))
  }
  switch (button.id) {
    case 'help': help(); break
    case 'close': dialog.close(); break
    case 'lang':
      language(!pl)
      if (game) {
        toolbar()
        game.translate()
      } else menu()
      break
    case 'solo':
    case 'online':
      versus = button.id === 'online'
      signal(versus ? 74 : 69)
      menu()
      break
    case 'start': start(); break
    case 'invite': void invite(button); break
    case 'menu': menu(); break
    case 'leave': leave(); break
  }
})

document.addEventListener('keydown', e => {
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return
  if (e.repeat && (e.key === ' ' || e.key === 'Enter')) return e.preventDefault()
  if (e.key === 'Enter' && document.activeElement === document.body && app.querySelector('#start:enabled')) {
    e.preventDefault()
    sound(!muted)
    start()
    return
  }
  const dir = ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
  const key = e.key.toUpperCase()
  if (dir < 0 && key !== 'Z' && key !== 'X') return
  e.preventDefault()
  if (e.repeat) return
  sound(!muted)
  if (game) game.press(dir === -1 ? key : '↑→↓←'[dir]!)
  else if (dir >= 0) {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    pick((selected + [3,1,3,5][dir]!) % 6)
  }
})

window.addEventListener('hashchange', () => location.reload())

language(pl)
if (location.hash.startsWith('#room=')) connect()
else menu()
