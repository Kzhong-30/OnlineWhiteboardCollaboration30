# 在线白板协作应用

一个功能完整的多用户实时白板协作应用，使用Yjs实现CRDT无冲突合并。

## 功能特性

- ✅ **多用户实时协作** - 支持无限用户同时在线绘制
- ✅ **CRDT无冲突合并** - 使用Yjs保证操作一致性
- ✅ **基础图形绘制** - 支持矩形、圆形、箭头、便签等
- ✅ **无限缩放平移** - 流畅的画布操作，帧率≥55fps
- ✅ **用户身份标识** - 每个用户有独特颜色和昵称
- ✅ **画布持久化存储** - 服务器重启后数据不丢失
- ✅ **操作日志清理** - 自动清理过期日志，优化内存
- ✅ **会话回放** - 按时间轴重放绘制过程
- ✅ **实时在线用户列表** - 显示当前在线用户
- ✅ **性能监测** - 实时FPS显示
- ✅ **Redis支持** - 可选Redis适配器支持集群部署

## 项目结构

```
.
├── backend/                 # 后端服务
│   ├── index.js            # 入口文件
│   ├── socketHandler.js    # Socket处理
│   ├── yDocManager.js      # Y文档管理
│   ├── userManager.js      # 用户管理
│   ├── test.js             # 后端测试
│   └── data/               # 持久化数据目录
├── frontend/               # 前端应用
│   └── src/
│       ├── App.tsx         # 主应用
│       ├── components/     # UI组件
│       │   ├── UsersList.tsx
│       │   ├── Controls.tsx
│       │   └── PerformanceMonitor.tsx
│       ├── hooks/          # 自定义钩子
│       │   └── useYjsCollaboration.ts
│       └── lib/            # 工具库
│           └── socket.ts
└── package.json            # 根项目配置
```

## 快速开始

### 1. 安装依赖

```bash
npm install
cd frontend && npm install
cd ../backend && npm install
```

### 2. 启动开发服务器

```bash
# 从根目录启动
npm run dev
```

或分别启动：

```bash
# 启动后端
cd backend && npm run dev

# 启动前端（新终端）
cd frontend && npm run dev
```

### 3. 打开应用

前端会在 http://localhost:5173 打开。

## 测试

### 后端测试

```bash
cd backend
npm run test
```

### 前端多用户测试

在浏览器中打开多个标签页到 http://localhost:5173，所有用户应该能看到同步的绘制内容。

### 性能测试

观察右下角的FPS监测，缩放和平移时应保持≥55fps。

## 技术栈

### 前端
- React 18 + TypeScript
- Vite
- Tailwind CSS
- tldraw (白板引擎)
- Yjs (CRDT)
- Socket.io-client

### 后端
- Node.js + Express
- Socket.io
- Yjs
- Redis (可选)

## 核心功能详解

### 用户身份标识
- 每个用户有随机生成的唯一ID
- 昵称格式为 `User [1-1000]`
- 8种不同颜色区分用户
- 用户列表显示当前在线用户

### Yjs与tldraw集成
- 使用tldraw的 `useEditor` 和 `store.listen` 监听本地变化
- 将tldraw的snapshot序列化存储到Yjs文档
- 远程更新通过 `store.loadSnapshot` 应用到本地
- 双向同步保证一致性

### 持久化存储
- Y文档状态每60秒自动保存到文件
- 服务器启动时加载已有文档
- 支持跨重启恢复
- 存储位置：`backend/data/`

### 日志清理机制
- 自动删除1小时前的操作日志
- 每次新操作时触发清理
- 防止内存无限增长

## 高级配置

### Redis配置
1. 启动Redis服务
2. 后端会自动连接本地Redis
3. 使用Redis适配器支持多服务器部署

### 自定义端口
- 后端：设置 `PORT` 环境变量
- 前端：修改 `frontend/src/lib/socket.ts` 中的服务器地址

## 已知限制
- Yjs与tldraw同步使用简单的snapshot方案，可优化为细粒度同步
- 回放功能暂不支持暂停/快进
- 用户列表暂不支持自定义昵称

## 后续优化方向
- 实现tldraw的文档变更细粒度映射
- 增强回放控制功能
- 添加更多用户配置选项
- 实现协作光标显示
- 优化大画布同步性能

## 许可证

ISC
