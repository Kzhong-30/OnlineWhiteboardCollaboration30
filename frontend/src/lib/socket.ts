// Socket 连接器
import { io, Socket } from 'socket.io-client';

let socketInstance: Socket | null = null;
const listeners: Record<string, Array<(...args: any[]) => void>> = {};

export function connectToServer(url: string = 'http://localhost:3001'): Promise<Socket> {
  return new Promise((resolve, reject) => {
    if (socketInstance && socketInstance.connected) {
      resolve(socketInstance);
      return;
    }

    socketInstance = io(url, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      console.log('Socket connected');
      resolve(socketInstance!);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      reject(error);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });
  });
}

export function getSocket(): Socket | null {
  return socketInstance;
}

export function emit(event: string, ...args: any[]) {
  if (socketInstance) {
    socketInstance.emit(event, ...args);
  }
}

export function on(event: string, handler: (...args: any[]) => void) {
  if (socketInstance) {
    socketInstance.on(event, handler);

    if (!listeners[event]) {
      listeners[event] = [];
    }
    listeners[event].push(handler);
  }
}

export function off(event: string, handler?: (...args: any[]) => void) {
  if (socketInstance) {
    if (handler) {
      socketInstance.off(event, handler);
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((h) => h !== handler);
      }
    } else {
      socketInstance.off(event);
      delete listeners[event];
    }
  }
}

export function disconnect() {
  if (socketInstance) {
    // 清理所有监听器
    Object.keys(listeners).forEach((event) => {
      listeners[event].forEach((handler) => {
        socketInstance?.off(event, handler);
      });
    });

    socketInstance.disconnect();
    socketInstance = null;
  }
}
