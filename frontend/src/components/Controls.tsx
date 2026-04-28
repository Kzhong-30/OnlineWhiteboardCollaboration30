// 控制界面组件
interface ControlsProps {
  isConnected: boolean;
  isReplaying: boolean;
  replayProgress: number;
  onRequestReplay: () => void;
}

export function Controls({ isConnected, isReplaying, replayProgress, onRequestReplay }: ControlsProps) {
  return (
    <div className='absolute top-4 right-4 bg-white p-4 rounded-lg shadow-md z-10 min-w-[200px'>
      {/* 连接状态指示器 */}
      <div className='flex items-center mb-3'>
        <div className={`w-3 h-3 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className='text-sm text-gray-600'>{isConnected ? '已连接' : '未连接'}</span>
      </div>

      {/* 回放控制 */}
      <button onClick={onRequestReplay} disabled={isReplaying || !isConnected} className='w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed'>
        {isReplaying ? '回放中...' : '开始回放'}
      </button>
      {isReplaying && (
        <div className='mt-3'>
          <div className='text-sm text-gray-600 mb-1'>回放进度: {Math.round(replayProgress)}%</div>
          <div className='w-full bg-gray-200 rounded-full h-2'>
            <div className='bg-blue-500 h-2 rounded-full transition-all duration-100' style={{ width: `${replayProgress}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}
