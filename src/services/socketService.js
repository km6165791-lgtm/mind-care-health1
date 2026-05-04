import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const SenderType = {
  PATIENT: 'PATIENT',
  DOCTOR:  'DOCTOR',
}

class SocketService {
  constructor() {
    this.socket     = null
    this.listeners  = new Map()  // event → [callbacks]
  }

  connect(token) {
    if (this.socket?.connected) return

    this.socket = io(SOCKET_URL, {
      auth: {
        authorization: token,  // Backend reads: socket.handshake.auth.authorization
      },
      reconnection:        true,
      reconnectionDelay:   1000,
      reconnectionAttempts: 5,
      transports: ['websocket', 'polling'],
    })

    this._registerGlobalEvents()
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
  }

  get isConnected() {
    return this.socket?.connected ?? false
  }
  _registerGlobalEvents() {
    this.socket.on('connect', () => {
      this._emit('connect', null)
    })

    this.socket.on('disconnect', (reason) => {
      this._emit('disconnect', reason)
    })

    this.socket.on('connect_error', (err) => {
      console.error('[Socket] Auth/connection error:', err.message)
      this._emit('connect_error', err)
    })

    this.socket.on('receiveMessage', (message) => {
      this._emit('receiveMessage', message)
    })
    this.socket.on('messageHistory', (messages) => {
      this._emit('messageHistory', messages)
    })

    this.socket.on('user-online', (data) => {
      this._emit('user-online', data)
    })

    this.socket.on('user-offline', (data) => {
      this._emit('user-offline', data)
    })

    this.socket.on('user-disconnected', (data) => {
      this._emit('user-disconnected', data)
    })

    this.socket.on('user-typing', (data) => {
      this._emit('user-typing', data)
    })

    this.socket.on('error', (data) => {
      console.error('[Socket] Server error:', data.message)
      this._emit('error', data)
    })
  }


  joinChat(targetUserId, senderType) {
    this._send('join-chat', { targetUserId, senderType })
  }

 
  sendMessage(messageText, targetUserId, senderType) {
    this._send('send-message', { messageText, targetUserId, senderType })
  }

  getHistory(targetUserId, senderType) {
    this._send('get-history', { targetUserId, senderType })
  }

  
  markAsRead(conversationId) {
    this._send('mark-as-read', { conversationId })
  }

  
  startTyping(conversationId) {
    this._send('start-typing', { conversationId })
  }

  stopTyping(conversationId) {
    this._send('stop-typing', { conversationId })
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, [])
    this.listeners.get(event).push(callback)

    return () => this.off(event, callback)
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return
    const filtered = this.listeners.get(event).filter((cb) => cb !== callback)
    this.listeners.set(event, filtered)
  }

  onReceiveMessage(cb)    { return this.on('receiveMessage', cb) }
  onMessageHistory(cb)    { return this.on('messageHistory', cb) }
  onUserOnline(cb)        { return this.on('user-online', cb) }
  onUserOffline(cb)       { return this.on('user-offline', cb) }
  onUserTyping(cb)        { return this.on('user-typing', cb) }
  onError(cb)             { return this.on('error', cb) }
  onConnect(cb)           { return this.on('connect', cb) }
  onDisconnect(cb)        { return this.on('disconnect', cb) }

  _send(event, data) {
    if (!this.socket?.connected) {
      console.warn(`[Socket] Cannot emit "${event}" — not connected`)
      return
    }
    this.socket.emit(event, data)
  }

  _emit(event, data) {
    const callbacks = this.listeners.get(event) || []
    callbacks.forEach((cb) => cb(data))
  }
}

export const socketService = new SocketService()
