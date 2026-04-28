// 后端主入口
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const handleSocket = require('./socketHandler');
const YDocManager = require('./yDocManager');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// 尝试使用Redis适配器，如果失败则使用内存适配器
try {
  const { createAdapter } = require('socket.io-redis');
  const { createClient } = require('redis');
  
  const pubClient = createClient({
    url: 'redis://localhost:6379'
  });
  const subClient = pubClient.duplicate();

  pubClient.connect().then(() => {
    console.log('Redis connected successfully');
    io.adapter(createAdapter(pubClient, subClient));
  }).catch((error) => {
    console.error('Redis connection failed, using memory adapter:', error);
  });
} catch (error) {
  console.error('Redis adapter not available, using memory adapter:', error);
}

// 初始化Socket处理
handleSocket(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// 优雅退出
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  const docManager = new YDocManager();
  docManager.destroy();
  process.exit(0);
});
