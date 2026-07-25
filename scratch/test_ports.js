const net = require('net');

const host = 'cloud-02951c.managed-vps.net';
const ports = [25, 465, 587, 80, 443, 2083, 2087];

ports.forEach(port => {
  const socket = new net.Socket();
  socket.setTimeout(3000);
  
  socket.on('connect', () => {
    console.log(`[SUCCESS] Connected to ${host}:${port}`);
    socket.destroy();
  });

  socket.on('timeout', () => {
    console.log(`[TIMEOUT] Connection to ${host}:${port} timed out`);
    socket.destroy();
  });

  socket.on('error', (err) => {
    console.log(`[ERROR] Connection to ${host}:${port} failed: ${err.message}`);
  });

  socket.connect(port, host);
});
