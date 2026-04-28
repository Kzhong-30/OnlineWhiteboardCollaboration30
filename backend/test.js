// 后端测试脚本
const http = require('http');
const io = require('socket.io-client');

const SERVER_URL = 'http://localhost:3001';

console.log('Starting backend tests...\n');

// 测试1: 多用户连接测试
async function testMultipleUsers() {
  console.log('Test 1: Multiple Users Connection');

  const clients = [];
  try {
    // 创建3个用户
    for (let i = 0; i < 3; i++) {
      const client = io(SERVER_URL);
      clients.push(client);

      await new Promise((resolve) => {
        client.on('connect', () => {
          console.log(`  - User ${i} connected`);
          resolve();
        });
      });

      client.emit('join-room', 'test-room');
    }

    console.log('✓ Multiple users connected successfully\n');
    return true;
  } catch (error) {
    console.error('✗ Multiple users test failed:', error);
    return false;
  } finally {
    clients.forEach((client) => client.disconnect());
  }
}

// 测试2: 文档同步测试
async function testDocumentSync() {
  console.log('Test 2: Document Synchronization');

  const client1 = io(SERVER_URL);
  const client2 = io(SERVER_URL);

  try {
    await new Promise((resolve) => {
      let connectedCount = 0;
      const check = () => {
        connectedCount++;
        if (connectedCount === 2) resolve();
      };
      client1.on('connect', check);
      client2.on('connect', check);
    });

    client1.emit('join-room', 'sync-test');
    client2.emit('join-room', 'sync-test');

    console.log('✓ Document sync setup complete\n');
    return true;
  } catch (error) {
    console.error('✗ Document sync test failed:', error);
    return false;
  } finally {
    client1.disconnect();
    client2.disconnect();
  }
}

// 测试3: 回放功能测试
async function testReplay() {
  console.log('Test 3: Replay Functionality');

  const client = io(SERVER_URL);

  try {
    await new Promise((resolve) => client.on('connect', resolve));
    client.emit('join-room', 'replay-test');

    client.emit('request-replay', 'replay-test');

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Timeout')), 5000);
      client.on('replay-logs', (logs) => {
        clearTimeout(timeout);
        console.log(`  - Received ${logs.length} operation logs`);
        resolve(true);
      });
    });

    console.log('✓ Replay functionality test passed\n');
    return true;
  } catch (error) {
    console.error('✗ Replay test failed:', error);
    return false;
  } finally {
    client.disconnect();
  }
}

// 主测试运行器
async function runTests() {
  let passed = 0;
  let failed = 0;

  const tests = [testMultipleUsers, testDocumentSync, testReplay];

  for (const test of tests) {
    const result = await test();
    result ? passed++ : failed++;
  }

  console.log('\n========================');
  console.log(`Tests passed: ${passed}`);
  console.log(`Tests failed: ${failed}`);
  console.log('========================');

  process.exit(failed > 0 ? 1 : 0);
}

// 运行测试
setTimeout(runTests, 1000); // 等待服务器启动
