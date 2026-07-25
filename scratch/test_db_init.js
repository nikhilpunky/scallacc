const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DB_DIR, 'db.sqlite');
const jsonDbFile = path.join(DB_DIR, 'db.json');

console.log('Using SQLite db file at:', DB_FILE);
console.log('Using JSON db file at:', jsonDbFile);

const dbInstance = new Database(DB_FILE);
dbInstance.pragma('journal_mode = WAL');

dbInstance.exec(`
  CREATE TABLE IF NOT EXISTS provisioning_logs (
    id TEXT PRIMARY KEY,
    _id TEXT,
    createdAt TEXT,
    "to" TEXT,
    clientName TEXT,
    panelUrl TEXT,
    username TEXT,
    password TEXT,
    serverIp TEXT,
    yourWebsite TEXT,
    domain TEXT,
    phone TEXT,
    spanelStatus TEXT,
    spanelError TEXT,
    emailStatus TEXT,
    mangoName TEXT
  )
`);

const rowCount = dbInstance.prepare('SELECT COUNT(*) as count FROM provisioning_logs').get().count;
console.log('Initial row count in provisioning_logs:', rowCount);

if (rowCount === 0 && fs.existsSync(jsonDbFile)) {
  console.log('Migrating records from db.json...');
  const fileData = fs.readFileSync(jsonDbFile, 'utf-8');
  const logs = JSON.parse(fileData);
  
  if (Array.isArray(logs) && logs.length > 0) {
    const insert = dbInstance.prepare(`
      INSERT INTO provisioning_logs (
        id, _id, createdAt, "to", clientName, panelUrl, username, password,
        serverIp, yourWebsite, domain, phone, spanelStatus, spanelError, emailStatus, mangoName
      ) VALUES (
        @id, @_id, @createdAt, @to, @clientName, @panelUrl, @username, @password,
        @serverIp, @yourWebsite, @domain, @phone, @spanelStatus, @spanelError, @emailStatus, @mangoName
      )
    `);
    
    const insertMany = dbInstance.transaction((items) => {
      for (const item of items) {
        const param = {
          id: item.id || item._id || '',
          _id: item._id || item.id || '',
          createdAt: item.createdAt || new Date().toISOString(),
          to: item.to || '',
          clientName: item.clientName || '',
          panelUrl: item.panelUrl || '',
          username: item.username || '',
          password: item.password || '',
          serverIp: item.serverIp || '',
          yourWebsite: item.yourWebsite || '',
          domain: item.domain || '',
          phone: item.phone ? String(item.phone) : '',
          spanelStatus: item.spanelStatus || '',
          spanelError: item.spanelError || '',
          emailStatus: item.emailStatus || '',
          mangoName: item.mangoName || ''
        };
        insert.run(param);
      }
    });
    
    insertMany(logs);
    console.log(`Successfully migrated ${logs.length} records to SQLite.`);
  }
}

const finalCount = dbInstance.prepare('SELECT COUNT(*) as count FROM provisioning_logs').get().count;
console.log('Final row count in provisioning_logs:', finalCount);

dbInstance.close();
