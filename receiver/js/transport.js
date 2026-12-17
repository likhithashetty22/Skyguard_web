
// SkyGuard cross-device WebSocket transport
// Both sender and receiver must use the same room ID.

const ROOM_ID = 'skyguard-demo';

const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const WS_URL = `${protocol}//${window.location.host}/ws/skyguard/${ROOM_ID}`;

const subscribers = [];
const pendingMessages = [];
const MAX_PENDING = 100;

let socket = null;
let reconnectTimer = null;
let reconnectDelay = 1500;

function dispatch(payload) {
  subscribers.forEach((callback) => {
    try {
      callback(payload);
    } catch (error) {
      console.error('[SkyGuard] Message handler error:', error);
    }
  });
}

function connect() {
  if (
    socket &&
    (socket.readyState === WebSocket.OPEN ||
     socket.readyState === WebSocket.CONNECTING)
  ) {
    return;
  }

  try {
    socket = new WebSocket(WS_URL);

    socket.addEventListener('open', () => {
      console.log('[SkyGuard] Connected to room:', ROOM_ID);
      reconnectDelay = 1500;

      dispatch({
        type: 'system',
        event: 'connected',
        room: ROOM_ID
      });

      // Send anything queued while the connection was opening.
      while (pendingMessages.length > 0 && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(pendingMessages.shift()));
      }
    });

    socket.addEventListener('message', (event) => {
      try {
        dispatch(JSON.parse(event.data));
      } catch (error) {
        console.warn('[SkyGuard] Invalid server message:', error);
      }
    });

    socket.addEventListener('close', () => {
      dispatch({ type: 'system', event: 'disconnected', room: ROOM_ID });
      scheduleReconnect();
    });

    socket.addEventListener('error', (error) => {
      console.warn('[SkyGuard] WebSocket error:', error);
    });
  } catch (error) {
    console.error('[SkyGuard] Could not connect:', error);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (reconnectTimer) return;

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
    reconnectDelay = Math.min(reconnectDelay * 1.5, 10000);
  }, reconnectDelay);
}

export function send(payload) {
  if (!payload || typeof payload !== 'object') return;

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
    return;
  }

  if (pendingMessages.length >= MAX_PENDING) {
    pendingMessages.shift();
  }

  pendingMessages.push(payload);
  connect();
}

export function onReceive(callback) {
  if (typeof callback === 'function') {
    subscribers.push(callback);
  }
}

// Start the connection as soon as this module is loaded.
connect();
