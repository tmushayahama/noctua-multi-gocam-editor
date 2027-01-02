import { nanoid } from '@reduxjs/toolkit'
import { io } from 'socket.io-client'
import { ENVIRONMENT } from '@/@noctua.core/data/constants'

/** What Barista tells every open page after a change to a model. */
interface RelayMessage {
  class: string
  model_id: string
  packet_id?: string
}

const ownPacketIds = new Set<string>()

/** An ID to send with a request, so the notice of it is known to be this page's own. */
export const createPacketId = () => {
  const packetId = nanoid()
  ownPacketIds.add(packetId)
  return packetId
}

interface ChangeListeners {
  onChange: (modelId: string) => void
  /** Connected again after a while without notices. */
  onReconnect: () => void
}

/** Listen for changes this page did not make. Gives the function to stop. */
export const listenForChanges = ({ onChange, onReconnect }: ChangeListeners) => {
  const socket = io(ENVIRONMENT.globalBaristaLocation)
  let wasConnected = false
  socket.on('connect', () => {
    if (wasConnected) onReconnect()
    wasConnected = true
  })
  socket.on('relay', (message: RelayMessage) => {
    // The same channel carries chat and cursor messages, which have other classes.
    if (message.class !== 'merge' && message.class !== 'rebuild') return
    if (!message.packet_id || !ownPacketIds.has(message.packet_id)) onChange(message.model_id)
  })
  return () => {
    socket.disconnect()
  }
}
