// Socket 处理
const YDocManager = require('./yDocManager');
const UserManager = require('./userManager');
const Y = require('yjs');

module.exports = function handleSocket(io) {
  const docManager = new YDocManager();
  const userManager = new UserManager();

  io.on('connection', (socket) => {
    const user = userManager.getUser(socket.id);
    console.log(`User ${user.name} connected: ${socket.id}`);

    // 通知其他用户有新用户加入
    io.emit('users-update', userManager.getAllUsers());

    socket.on('join-room', (roomName) => {
      socket.join(roomName);
      console.log(`User ${user.name} joined room ${roomName}`);

      // 获取或创建Yjs文档
      const doc = docManager.getDoc(roomName);

      // 发送初始状态
      socket.emit('initial-state', {
        user: user,
        update: Y.encodeStateAsUpdate(doc),
        users: userManager.getAllUsers(),
      });

      // 通知房间内其他用户
      socket.to(roomName).emit('user-joined', user);

      // 处理更新
      socket.on('update', ({ roomName, update }) => {
        try {
          docManager.applyUpdate(roomName, update);
          socket.to(roomName).emit('update', { update, user });
        } catch (error) {
          console.error('Error applying update:', error);
        }
      });

      // 处理回放请求
      socket.on('request-replay', (roomName) => {
        const logs = docManager.getOperationLogs(roomName);
        socket.emit('replay-logs', logs);
      });

      // 处理用户存在检测
      socket.on('user-presence', (presence) => {
        socket.to(roomName).emit('user-presence', { ...presence, user });
      });
    });

    socket.on('disconnect', () => {
      console.log(`User ${user.name} disconnected: ${socket.id}`);
      userManager.removeUser(socket.id);
      io.emit('users-update', userManager.getAllUsers());
    });
  });
};
