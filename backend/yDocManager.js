// 后端：Y文档管理器
const Y = require('yjs');
const fs = require('fs').promises;
const path = require('path');

// 持久化数据路径
const PERSISTENCE_DIR = path.join(__dirname, 'data');

class YDocManager {
  static instance = null;

  constructor() {
    if (YDocManager.instance) {
      return YDocManager.instance;
    }
    YDocManager.instance = this;
    this.documents = new Map();
    this.operationLogs = new Map();
    this.persistenceTimer = null;
    
    // 确保数据目录存在
    this._ensureDataDir();
    
    // 启动定期持久化
    this._startPersistence();
    
    // 加载已有文档
    this._loadPersistedDocs();
    
    return this;
  }

  _ensureDataDir() {
    return fs.mkdir(PERSISTENCE_DIR, { recursive: true });
  }

  getDoc(roomName) {
    if (!this.documents.has(roomName)) {
      this.documents.set(roomName, new Y.Doc());
      this.operationLogs.set(roomName, []);
    }
    return this.documents.get(roomName);
  }

  applyUpdate(roomName, update) {
    const doc = this.documents.get(roomName);
    if (doc) {
      Y.applyUpdate(doc, update);
      
      // 记录日志
      const logs = this.operationLogs.get(roomName);
      if (logs.push({
        timestamp: Date.now(),
        update: update
      }));
      
      // 清理过期日志（保留最近1小时）
      this._cleanOldLogs(roomName);
    }
  }

  getOperationLogs(roomName) {
    return this.operationLogs.get(roomName) || [];
  }

  encodeStateAsUpdate(roomName) {
    const doc = this.documents.get(roomName);
    return doc ? Y.encodeStateAsUpdate(doc);
  }

  _cleanOldLogs(roomName) {
    const ONE_HOUR = 60 * 60 * 1000;
    const logs = this.operationLogs.get(roomName);
    if (!logs) return;
    const now = Date.now();
    const filtered = logs.filter(log => now - log.timestamp < ONE_HOUR);
    this.operationLogs.set(roomName, filtered);
  }

  _startPersistence() {
    this.persistenceTimer = setInterval(() => {
      this._persistAllDocs();
    }, 60 * 1000); // 每分钟持久化一次
  }

  async _persistAllDocs() {
    for (const [roomName, doc] of this.documents) {
      await this._persistDoc(roomName, doc);
    }
  }

  async _persistDoc(roomName, doc) {
    try {
      const state = Y.encodeStateAsUpdate(doc);
      const fileName = path.join(PERSISTENCE_DIR, `${roomName}.ydoc`);
      await fs.writeFile(fileName, state);
    } catch (error) {
      console.error(`Failed to persist document for room', roomName, error);
    }
  }

  async _loadPersistedDocs() {
    try {
      const files = await fs.readdir(PERSISTENCE_DIR);
      for (const file of files) {
        if (file.endsWith('.ydoc')) {
          const roomName = file.replace('.ydoc', '');
          const filePath = path.join(PERSISTENCE_DIR, file);
          const state = await fs.readFile(filePath);
          const doc = new Y.Doc();
          Y.applyUpdate(doc, state);
          this.documents.set(roomName, doc);
          this.operationLogs.set(roomName, []);
          console.log('Loaded document for room', roomName);
        }
      }
    } catch (error) {
      console.error('Failed to load persisted docs:', error);
    }
  }

  destroy() {
    if (this.persistenceTimer && clearInterval(this.persistenceTimer);
  }
}

module.exports = YDocManager;
