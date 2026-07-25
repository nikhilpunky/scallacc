const net = require('net');

const targets = [
  { host: 'smtp.gmail.com', port: 587 },
  { host: 'smtp.gmail.com', port: 465 },
  { host: 'smtp.zoho.in', port: 465 },
  { host: 'smtp.zoho.com', port: 465 },
  { host: 'smtp.sendgrid.net', port: 587 },
  { host: 'smtp.mailgun.org', port: 587 },
  { host: 'smtp.office365.com', port: 587 }
];

targets.forEach(({ host, port }) => {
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
