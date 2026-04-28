// 主App组件
import { Tldraw, TldrawEditor } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { UsersList } from './components/UsersList';
import { Controls } from './components/Controls';
import { PerformanceMonitor } from './components/PerformanceMonitor';
import { useYjsCollaboration } from './hooks/useYjsCollaboration';

function App() {
  const roomName = 'whiteboard-room';
  const { 
    currentUser, 
    users, 
    isConnected, 
    isReplaying, 
    replayProgress, 
    requestReplay 
  } = useYjsCollaboration(roomName);

  return (
    <div className="w-full h-full relative">
      <TldrawEditor persistenceKey="tldraw-whiteboard" />
      
      {/* 组件 */}
      <UsersList users={users} currentUser={currentUser} />
      <Controls 
        isConnected={isConnected} 
        isReplaying={isReplaying} 
        replayProgress={replayProgress} 
        onRequestReplay={requestReplay} 
      />
      <PerformanceMonitor />
    </div>
  );
}

export default App;
