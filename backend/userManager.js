// 用户管理器
const crypto = require('crypto');

const userColors = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F97316', // orange
];

class UserManager {
  static instance = null;

  constructor() {
    if (UserManager.instance) {
      return UserManager.instance;
    }
    UserManager.instance = this;
    this.users = new Map();
    return this;
  }

  // 生成或获取用户信息
  getUser(socketId) {
    if (this.users.has(socketId)) {
      return this.users.get(socketId);
    }

    // 新用户，生成信息
    const user = {
      id: crypto.randomUUID(),
      name: `User ${Math.floor(Math.random() * 1000) + 1}`,
      color: userColors[this.users.size % userColors.length],
      socketId: socketId,
      connectedAt: Date.now(),
    };

    this.users.set(socketId, user);
    return user;
  }

  removeUser(socketId) {
    this.users.delete(socketId);
  }

  getAllUsers() {
    return Array.from(this.users.values());
  }
}

module.exports = UserManager;
