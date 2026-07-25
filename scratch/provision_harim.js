const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Load environment variables manually
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      process.env[key] = val;
    }
  });
}

const SPANEL_API_URL = process.env.SPANEL_API_URL;
const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN;

async function run() {
  const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
  const db = new Database(dbPath);

  try {
    // 1. Fetch current record
    const record = db.prepare('SELECT * FROM provisioning_logs WHERE username = ?').get('harim');
    if (!record) {
      console.error('Account with username harim not found in database.');
      return;
    }
    console.log('Current DB Record:', record);

    // 2. Call SPanel API with domain omitted/empty
    const postDataParams = {
      token: SPANEL_API_TOKEN,
      action: 'accounts/wwwacct',
      username: record.username,
      password: record.password,
      quota: '10240',
      inodes: '10000',
      emails: '0',
      databases: '0',
      package: 'WordPressTurbolitePlan1Year'
    };

    const postData = new URLSearchParams(postDataParams);
    postData.append('permissions[email]', 'all');
    postData.append('permissions[domain][]', 'domains');
    postData.append('permissions[domain][]', 'redirects');

    console.log('Calling SPanel API to create account...');
    const response = await fetch(SPANEL_API_URL, {
      method: 'POST',
      body: postData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const resultText = await response.text();
    console.log('SPanel API response:', resultText);
    const result = JSON.parse(resultText);

    if (result.result === 'success' || result.status === 'success') {
      const autoDomain = result.data?.domain;
      const ip = result.data?.ip || '213.163.199.230';
      const panelUrl = 'https://cloud-02951c.managed-vps.net/spanel/';

      console.log(`Success! Domain: ${autoDomain}, IP: ${ip}`);

      // 3. Update database record
      const updateStmt = db.prepare(`
        UPDATE provisioning_logs
        SET domain = ?, yourWebsite = ?, serverIp = ?, panelUrl = ?, spanelStatus = ?, spanelError = ?
        WHERE id = ?
      `);
      
      const info = updateStmt.run(autoDomain, autoDomain, ip, panelUrl, 'success', '', record.id);
      console.log('Database updated, rows affected:', info.changes);

      // 4. Verify update
      const updatedRecord = db.prepare('SELECT * FROM provisioning_logs WHERE username = ?').get('harim');
      console.log('Updated DB Record:', updatedRecord);
    } else {
      console.error('SPanel creation failed:', result.msg || result.message || result);
    }
  } catch (err) {
    console.error('Error during execution:', err);
  } finally {
    db.close();
  }
}

run().catch(console.error);
