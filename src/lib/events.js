import { EventEmitter } from "events";

const globalForBus = globalThis;
const bus = globalForBus.__taskflowBus || new EventEmitter();
bus.setMaxListeners(0);
globalForBus.__taskflowBus = bus;

export function subscribe(userId, handler) {
  const channel = `user:${userId}`;
  bus.on(channel, handler);
  return () => bus.off(channel, handler);
}

export function emitTaskEvent(userId, payload) {
  bus.emit(`user:${userId}`, payload);
}
