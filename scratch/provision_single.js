const fs = require('fs');
const path = require('path');

const acc = {
  name: 'Pradeep Kumar Korupolu',
  email: 'pradeepkumarkorupolu@gmail.com',
  username: 'prade', // We will resolve unique username in script
  password: Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!',
  domain: '',
  packageName: 'WordPressTurbolitePlan1Year',
  phone: ''
};

async function run() {
  const Database = require('better-sqlite3');
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);

  // Check if username already exists
  const existingLogs = db.prepare('SELECT username FROM provisioning_logs').all();
  const existingUsernames = new Set(existingLogs.map(l => (l.username || '').toLowerCase()));
  
  let finalUsername = acc.username;
  let suffix = 1;
  while (existingUsernames.has(finalUsername)) {
    const suffixStr = String(suffix);
    finalUsername = acc.username.slice(0, 8 - suffixStr.length) + suffixStr;
    suffix++;
  }
  acc.username = finalUsername;

  console.log(`Creating SPanel account for ${acc.name} (${acc.email})...`);
  console.log(`Username: ${acc.username}, Domain: (empty), Package: ${acc.packageName}`);

  let spanelStatus = 'success';
  let spanelError = '';
  let serverIp = '213.163.199.230';
  let emailStatus = 'failed';

  try {
    const createRes = await fetch('http://localhost:6714/api/create-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        domain: acc.domain,
        username: acc.username,
        password: acc.password,
        packageName: acc.packageName
      })
    });
    
    const createResult = await createRes.json();
    
    if (!createResult.success) {
      spanelStatus = 'failed';
      spanelError = createResult.error || 'Unknown SPanel error';
      console.error(`- SPanel creation failed: ${spanelError}`);
    } else {
      serverIp = createResult.data?.data?.ip || serverIp;
      const autoDomain = createResult.data?.data?.domain;
      if (autoDomain) {
        acc.domain = autoDomain;
      }
      console.log(`- SPanel creation success! Server IP: ${serverIp}, Domain: ${acc.domain}`);
    }
  } catch (err) {
    spanelStatus = 'failed';
    spanelError = err.message;
    console.error(`- SPanel creation fetch error: ${err.message}`);
  }

  if (spanelStatus === 'success') {
    try {
      console.log(`- Sending welcome email to ${acc.email}...`);
      const emailRes = await fetch('http://localhost:6714/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: acc.email,
          clientName: acc.name,
          panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
          username: acc.username,
          password: acc.password,
          serverIp: serverIp,
          yourWebsite: acc.domain || 'deploidx.com'
        })
      });
      
      const emailResult = await emailRes.json();
      if (emailResult.success) {
        emailStatus = 'sent';
        console.log(`- Welcome email sent successfully! Message ID: ${emailResult.messageId}`);
      } else {
        console.error(`- Welcome email dispatch failed: ${emailResult.error}`);
      }
    } catch (err) {
      console.error(`- Welcome email fetch error: ${err.message}`);
    }
  }

  // Save log to SQLite DB
  try {
    console.log(`- Logging execution details to SQLite archive...`);
    const saveRes = await fetch('http://localhost:6714/api/db/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: acc.email,
        clientName: acc.name,
        panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
        username: acc.username,
        password: acc.password,
        serverIp: serverIp,
        yourWebsite: acc.domain || 'deploidx.com',
        domain: acc.domain,
        phone: acc.phone,
        spanelStatus,
        spanelError,
        emailStatus,
        mangoName: '1 Year Wordpress Hosting',
        createdBy: 'system',
        batchId: `single_${Date.now()}`
      })
    });
    const saveResult = await saveRes.json();
    if (saveResult.success) {
      console.log(`- Successfully archived with ID: ${saveResult.id}`);
    } else {
      console.error(`- Archiving failed: ${saveResult.error}`);
    }
  } catch (err) {
    console.error(`- Archiving fetch error: ${err.message}`);
  }

  db.close();
}

run().catch(console.error);
