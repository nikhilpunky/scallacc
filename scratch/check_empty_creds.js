const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

try {
  const rows = db.prepare(`
    SELECT id, "to", clientName, username, password
    FROM provisioning_logs 
    WHERE spanelStatus = 'success'
  `).all();
  
  const emptyUser = rows.filter(r => !r.username);
  const emptyPass = rows.filter(r => !r.password);
  
  console.log(`Successful SPanel accounts with empty username: ${emptyUser.length}`);
  console.log(`Successful SPanel accounts with empty password: ${emptyPass.length}`);
  
  if (emptyUser.length > 0) {
    console.log('Sample empty username rows:', emptyUser.slice(0, 5));
  }
  if (emptyPass.length > 0) {
    console.log('Sample empty password rows:', emptyPass.slice(0, 5));
  }
} catch (e) {
  console.error(e);
} finally {
  db.close();
}
