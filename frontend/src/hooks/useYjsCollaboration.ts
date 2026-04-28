// Yjs与tldraw集成钩子 (改进版)
import { useState, useEffect, useRef, useCallback } from 'react';
import { useEditor, Editor, TLRecord } from '@tldraw/tldraw';
import * as Y from 'yjs';
import * as socket from '../lib/socket';

export interface User {
  id: string;
  name: string;
  color: string;
}

export function useYjsCollaboration(roomName: string = 'whiteboard-room') {
  const editor = useEditor();
  const docRef = useRef<Y.Doc | null>(null);
  const yRecordsRef = useRef<Y.Map<any> | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayProgress, setReplayProgress] = useState(0);
  const replayIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isApplyingRemoteUpdateRef = useRef(false);
  const localChangeTimerRef = useRef<NodeJS.Timeout>();

  // 防抖发送更新
  const debouncedSendUpdate = useCallback(() => {
    if (localChangeTimerRef.current) {
      clearTimeout(localChangeTimerRef.current);
    }
    localChangeTimerRef.current = setTimeout(() => {
      if (docRef.current && !isReplaying && !isApplyingRemoteUpdateRef.current) {
        const update = Y.encodeStateAsUpdate(docRef.current);
        socket.emit('update', { roomName, update });
      }
    }, 100); // 100ms防抖
  }, [roomName, isReplaying]);

  // 初始化Y文档
  useEffect(() => {
    if (!editor) return;

    docRef.current = new Y.Doc();
    yRecordsRef.current = docRef.current.getMap('records');

    // 连接到服务器
    socket
      .connectToServer()
      .then(() => {
        setIsConnected(true);
        socket.emit('join-room', roomName);
      })
      .catch((error) => {
        console.error('Failed to connect:', error);
        setIsConnected(false);
      });

    // 监听初始状态
    const handleInitialState = ({ user, update, users }: any) => {
      setCurrentUser(user);
      setUsers(users);
      if (docRef.current && update) {
        Y.applyUpdate(docRef.current, update);
        syncYjsToTldraw(editor, docRef.current);
      }
    };

    // 监听远程更新
    const handleUpdate = ({ update, user }: any) => {
      if (docRef.current && !isReplaying) {
        isApplyingRemoteUpdateRef.current = true;
        Y.applyUpdate(docRef.current, update);
        syncYjsToTldraw(editor, docRef.current);
        isApplyingRemoteUpdateRef.current = false;
      }
    };

    // 监听用户变化
    const handleUsersUpdate = (newUsers: User[]) => {
      setUsers(newUsers);
    };

    const handleUserJoined = (user: User) => {
      setUsers((prev) => [...prev.filter((u) => u.id !== user.id), user]);
    };

    const handleReplayLogs = (logs: any[]) => {
      startReplay(logs, editor);
    };

    socket.on('initial-state', handleInitialState);
    socket.on('update', handleUpdate);
    socket.on('users-update', handleUsersUpdate);
    socket.on('user-joined', handleUserJoined);
    socket.on('replay-logs', handleReplayLogs);

    // 监听tldraw变化
    const unsubscribe = editor.store.listen(() => {
      if (!isApplyingRemoteUpdateRef.current && !isReplaying && docRef.current && yRecordsRef.current) {
        syncTldrawToYjs(editor, yRecordsRef.current);
        debouncedSendUpdate();
      }
    });

    return () => {
      unsubscribe();
      socket.off('initial-state', handleInitialState);
      socket.off('update', handleUpdate);
      socket.off('users-update', handleUsersUpdate);
      socket.off('user-joined', handleUserJoined);
      socket.off('replay-logs', handleReplayLogs);
      socket.disconnect();
      if (docRef.current) {
        docRef.current.destroy();
      }
      if (replayIntervalRef.current) {
        clearInterval(replayIntervalRef.current);
      }
      if (localChangeTimerRef.current) {
        clearTimeout(localChangeTimerRef.current);
      }
    };
  }, [editor, roomName, isReplaying, debouncedSendUpdate]);

  // 同步tldraw到Yjs
  const syncTldrawToYjs = useCallback((editor: Editor, yRecords: Y.Map<any>) => {
    const records = editor.store.allRecords();
    const recordsObject: Record<string, any> = {};

    records.forEach((record, id) => {
      recordsObject[id] = record;
    });

    yRecords.clear();
    Object.entries(recordsObject).forEach(([id, record]) => {
      yRecords.set(id, record);
    });
  }, []);

  // 同步Yjs到tldraw
  const syncYjsToTldraw = useCallback((editor: Editor, doc: Y.Doc) => {
    const yRecords = doc.getMap('records');
    const records: Record<string, TLRecord> = {};

    yRecords.forEach((record, id) => {
      records[id] = record;
    });

    if (Object.keys(records).length > 0) {
      editor.store.mergeRemoteChanges(() => {
        editor.store.put(Object.values(records));
      });
    }
  }, []);

  // 开始回放
  const startReplay = useCallback(
    (logs: any[], editor: Editor) => {
      setIsReplaying(true);
      setReplayProgress(0);

      if (docRef.current) {
        docRef.current.destroy();
        docRef.current = new Y.Doc();
        yRecordsRef.current = docRef.current.getMap('records');
      }

      let currentIndex = 0;
      const totalLogs = logs.length;

      replayIntervalRef.current = setInterval(() => {
        if (currentIndex < totalLogs) {
          const log = logs[currentIndex];
          if (docRef.current) {
            isApplyingRemoteUpdateRef.current = true;
            Y.applyUpdate(docRef.current, log.update);
            syncYjsToTldraw(editor, docRef.current);
            isApplyingRemoteUpdateRef.current = false;
          }
          currentIndex++;
          setReplayProgress((currentIndex / totalLogs) * 100);
        } else {
          if (replayIntervalRef.current) {
            clearInterval(replayIntervalRef.current);
          }
          setIsReplaying(false);
        }
      }, 100);
    },
    [syncYjsToTldraw],
  );

  const requestReplay = useCallback(() => {
    socket.emit('request-replay', roomName);
  }, [roomName]);

  return {
    currentUser,
    users,
    isConnected,
    isReplaying,
    replayProgress,
    requestReplay,
  };
}
