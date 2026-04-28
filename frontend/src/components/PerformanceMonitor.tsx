// 性能监测组件
import { useState, useEffect, useRef } from 'react';

export function PerformanceMonitor() {
  const [fps, setFps] = useState(0);
  const frameCount = useRef(0);
  const lastTime = useRef(Date.now());
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const updateFPS = () => {
      frameCount.current++;
      const now = Date.now();
      
      if (now - lastTime.current >= 1000) {
        setFps(frameCount.current);
        frameCount.current = 0;
        lastTime.current = now;
      }
      
      animationFrameRef.current = requestAnimationFrame(updateFPS);
    };

    animationFrameRef.current = requestAnimationFrame(updateFPS);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className={`absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-md z-10`}>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${fps >= 55 ? 'bg-green-500' : fps >= 30 ? 'bg-yellow-500' : 'bg-red-500'}" />
        <span className="text-sm font-mono">
          FPS: <span className={fps >= 55 ? 'text-green-600' : fps >= 30 ? 'text-yellow-600' : 'text-red-600'} font-bold">{fps}</span>
        </span>
      </div>
    </div>
  );
}
