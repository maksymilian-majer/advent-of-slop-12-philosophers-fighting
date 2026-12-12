import { Peer, type DataConnection } from 'peerjs';

export type Player = { fighter: number; ready: boolean; progress: number; time: number | null };
export type RoomError = '' | 'invalid' | 'expired' | 'full' | 'unavailable' | 'disconnected' | 'unsupported';
export type Room = {
  status: 'connecting' | 'waiting' | 'connected' | 'error';
  error: RoomError;
  invite: string;
  host: boolean;
  me: Player;
  rival: Player | null;
  start: number | null;
  winner: 'me' | 'rival' | 'draw' | null;
};

type Message =
  | { type: 'full' | 'ready' | 'concede' }
  | { type: 'pick'; fighter: number }
  | { type: 'ping' }
  | { type: 'pong' | 'start'; at: number }
  | { type: 'progress'; count: number; time: number | null };

const player = (fighter: number): Player => ({ fighter, ready: false, progress: 0, time: null });
const now = () => performance.now();

export function online(update: (state: Room) => void) {
  const joining = location.hash.startsWith('#room=');
  const id = joining ? location.hash.slice(6) : crypto.randomUUID?.();
  // History state survives reloads but isn't included when copying the invite URL.
  const host = !joining || history.state?.owner === id;
  if (!joining && id) history.replaceState({ owner: id }, '', '#room=' + id);
  const room: Room = {
    host, invite: location.href, status: 'connecting', error: '',
    me: player(host ? 0 : 1), rival: null, start: null, winner: null,
  };

  let peer: Peer | undefined;
  let channel: DataConnection | undefined;
  let timeout = 0;
  let decision = 0;
  let closed = false;
  let reconnecting = false;
  const emit = () => {
    if (!closed) update({ ...room, me: { ...room.me }, rival: room.rival && { ...room.rival } });
  };
  const send = (message: Message) => {
    if (channel?.open) channel.send(message);
  };

  function begin(at: number) {
    room.start = at;
    room.winner = null;
    room.me = player(room.me.fighter);
    room.rival = player(room.rival!.fighter);
    emit();
  }

  // The best round-trip sample minimizes clock skew from transient network delays.
  let sent = 0, samples = 0, best = Infinity, offset = 0;
  function ping() {
    sent = now();
    send({ type: 'ping' });
  }

  function ready(p: Player) {
    if (p.ready || (room.start !== null && !room.winner)) return;
    p.ready = true;
    if (host && room.me.ready && room.rival?.ready) {
      samples = 0;
      best = Infinity;
      ping();
    }
    emit();
  }

  // A finisher waits for the rival's result or concession. Ordered messages ensure
  // a faster rival's finish can't be overtaken by an acknowledgment.
  function decide() {
    const mine = room.me.time;
    const theirs = room.rival!.time;
    if (theirs === null) return;
    clearTimeout(decision);
    if (mine !== null) {
      room.winner = mine === theirs ? 'draw' : mine < theirs ? 'me' : 'rival';
    } else {
      decision = window.setTimeout(() => {
        room.winner = 'rival';
        send({ type: 'concede' });
        emit();
      }, room.start! + theirs - now());
    }
  }

  function receive(message: Message) {
    if (!message || typeof message !== 'object') return;
    if (message.type === 'full' && !host) return fail('full');
    if (message.type === 'pick') {
      const { fighter } = message;
      if (!Number.isInteger(fighter) || fighter < 0 || fighter > 5 || room.rival?.ready) return;
      if (room.start !== null && !room.winner) return;
      if (!room.rival) {
        clearTimeout(timeout);
        room.status = 'connected';
        room.rival = player(fighter);
      }
      room.rival.fighter = fighter;
      emit();
      return;
    }
    const rival = room.rival;
    if (!rival) return;
    switch (message.type) {
      case 'ready':
        ready(rival);
        break;
      case 'ping':
        if (!host) send({ type: 'pong', at: now() });
        break;
      case 'pong': {
        if (!host || !rival.ready || !room.me.ready || !Number.isFinite(message.at)) return;
        const rtt = now() - sent;
        if (rtt < best) {
          best = rtt;
          offset = message.at - sent - rtt / 2;
        }
        if (++samples < 3) return ping();
        const at = now() + 3300 + best;
        send({ type: 'start', at: at + offset });
        begin(at);
        break;
      }
      case 'start':
        if (!host && rival.ready && room.me.ready && Number.isFinite(message.at)) begin(message.at);
        break;
      case 'progress': {
        const { count, time } = message;
        if (room.winner || room.start === null || rival.time !== null || !Number.isInteger(count) || count < 0 || count > 6) return;
        if (count === 6 ? time === null || !Number.isFinite(time) || time < 0 : time !== null) return;
        rival.progress = count;
        rival.time = time;
        decide();
        emit();
        break;
      }
      case 'concede':
        if (!room.winner && room.me.time !== null && !room.me.ready) {
          room.winner = 'me';
          emit();
        }
    }
  }

  function stop() {
    clearTimeout(timeout);
    clearTimeout(decision);
    channel = undefined;
    const previous = peer;
    peer = undefined;
    previous?.destroy();
  }

  function fail(error: RoomError) {
    if (closed) return;
    room.status = 'error';
    room.error = error;
    stop();
    emit();
  }

  function lost() {
    clearTimeout(decision);
    const previous = channel;
    channel = undefined;
    previous?.close();
    room.me = player(room.me.fighter);
    room.rival = room.start = room.winner = null;
    room.status = host ? 'waiting' : 'connecting';
    if (!host) {
      reconnecting = true;
      stop();
      timeout = window.setTimeout(connect, 1300);
    }
    emit();
  }

  function listen(c: DataConnection) {
    c.on('open', () => {
      if (closed) return c.close();
      if (channel) {
        c.send({ type: 'full' });
        window.setTimeout(() => c.close(), 1000);
        return;
      }
      channel = c;
      send({ type: 'pick', fighter: room.me.fighter });
      if (room.me.ready) send({ type: 'ready' });
    });
    c.on('data', data => {
      if (channel === c) receive(data as Message);
    });
    c.on('close', () => {
      if (channel === c) lost();
    });
    c.on('error', () => {
      if (channel === c) lost();
    });
  }

  function connect() {
    if (closed) return;
    emit();
    if (!window.RTCPeerConnection || !crypto.randomUUID) return fail('unsupported');
    if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(id)) return fail('invalid');
    timeout = window.setTimeout(() => fail('unavailable'), 15000);
    const p = peer = new Peer(host ? 'filozof-' + id : crypto.randomUUID());
    p.on('open', () => {
      if (peer !== p) return;
      if (host) {
        clearTimeout(timeout);
        if (!channel) room.status = 'waiting';
        emit();
      } else if (!channel) {
        listen(p.connect('filozof-' + id, { reliable: true, serialization: 'json' }));
      }
    });
    p.on('connection', c => host ? listen(c) : c.close());
    p.on('disconnected', () => {
      if (peer === p && !p.destroyed && !closed) p.reconnect();
    });
    p.on('error', e => {
      if (peer !== p || closed) return;
      if (e.type === 'browser-incompatible') return fail('unsupported');
      if (!host && e.type === 'peer-unavailable') return fail(reconnecting ? 'disconnected' : 'expired');
      if (e.type === 'unavailable-id') return fail('full');
      if (!channel?.open) fail('unavailable');
    });
  }

  function close() {
    closed = true;
    stop();
    window.removeEventListener('pagehide', close);
  }
  window.addEventListener('pagehide', close);
  queueMicrotask(connect);
  return {
    choose(fighter: number) {
      if (room.me.ready || (room.start !== null && !room.winner)) return;
      room.me.fighter = fighter;
      send({ type: 'pick', fighter });
      emit();
    },
    ready() {
      if (room.me.ready || (room.start !== null && !room.winner)) return;
      if (room.status !== 'waiting' && room.status !== 'connected') return;
      send({ type: 'ready' });
      ready(room.me);
    },
    progress(count: number, done = false) {
      const at = now();
      if (room.start === null || at < room.start || room.winner || room.me.time !== null) return;
      room.me.progress = count;
      room.me.time = done ? Math.round(at - room.start) : null;
      send({ type: 'progress', count, time: room.me.time });
      decide();
      emit();
    },
    close() {
      close();
      history.replaceState(null, '', location.pathname + location.search);
    },
  };
}
