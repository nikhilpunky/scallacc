const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Load environment variables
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

const SPANEL_API_URL = process.env.SPANEL_API_URL || 'https://cloud-02951c.managed-vps.net/spanel/api.php';
const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN || 'e5ece82f0d99d79f3fa6d8ebbaf4b165caf6e158';

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

const targetAccounts = [
  { name: 'USHA Kavarthapu', email: 'antarmukhanandaswami@gmail.com', username: 'antarmuk', password: 'jjjfb0tnRDA9!', plan: '4 Years Wordpress Hosting', package: 'WordPressTurboPlan4Year' },
  { name: 'Poreddy Adilakshmi', email: 'lakshmijanardhan929@gmail.com', username: 'lakshmij', password: 'kqyjwusxN2DA!', plan: '4 Years Wordpress Hosting', package: 'WordPressTurboPlan4Year' },
  { name: 'Alekha Rao Devisetty', email: 'klaaracreativeworks@gmail.com', username: 'klaaracr', password: '39kv85mmCXOE!', plan: '1 Year Wordpress Hosting', package: 'WordPressTurbolitePlan1Year' },
  { name: 'A Bala Santhoshi', email: 'amujurusanthoshi@gmail.com', username: 'amujurus', password: 'qnlptglrU0GO!', plan: '1 Year Wordpress Hosting', package: 'WordPressTurbolitePlan1Year' },
  { name: 'uskala sayavva', email: 'ushkalasayavva@gmail.com', username: 'ushkalas', password: 'iejsq15mV3Z9!', plan: '4 Years Wordpress Hosting', package: 'WordPressTurboPlan4Year' },
  { name: 'pchandrasekhar', email: 'pthsekhar@gmail.com', username: 'pthsekha', password: 'du5rxm45D0AP!', plan: '1 Year Wordpress Hosting', package: 'WordPressTurbolitePlan1Year' },
  { name: 'P SURYANARAYANA', email: 'suryapalli999@gmail.com', username: 'suryapal', password: 'fgqk5r6fZ7JG!', plan: '1 Year Wordpress Hosting', package: 'WordPressTurbolitePlan1Year' },
  { name: 'VVMohan kumar', email: 'vmkastronumerology@gmail.com', username: 'vmkastro', password: 'li9mo6ga96DZ!', plan: '1 Year Wordpress Hosting', package: 'WordPressTurbolitePlan1Year' },
  { name: 'Rama devi', email: 'windecwindowtreatment@gmail.com', username: 'windecwi', password: 'x5tc2txbUEM8!', plan: '1 Year Wordpress Hosting', package: 'WordPressTurbolitePlan1Year' },
  { name: 'N B Solmon', email: 'billysolmon967@gmail.com', username: 'billysol', password: 'l4befhhhQPMF!', plan: '4 Years Wordpress Hosting', package: 'WordPressTurboPlan4Year' }
];

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function triggerSpanelApi() {
  console.log(`=== Triggering SPanel Account Creation for 10 Target Accounts ===`);
  console.log(`API URL: ${SPANEL_API_URL}`);

  const updateStmt = db.prepare('UPDATE provisioning_logs SET spanelStatus = ?, spanelError = ?, domain = ?, yourWebsite = ? WHERE username = ?');

  for (let i = 0; i < targetAccounts.length; i++) {
    const acc = targetAccounts[i];
    console.log(`\n[${i + 1}/10] Triggering SPanel creation for ${acc.name} (${acc.email})...`);
    console.log(`- Username: ${acc.username} | Package: ${acc.package}`);

    const postParams = new URLSearchParams({
      token: SPANEL_API_TOKEN,
      action: 'accounts/wwwacct',
      username: acc.username,
      password: acc.password,
      package: acc.package,
      quota: '10240',
      inodes: '10000',
      emails: '0',
      databases: '0'
    });
    postParams.append('permissions[email]', 'all');
    postParams.append('permissions[domain][]', 'domains');
    postParams.append('permissions[domain][]', 'redirects');

    let responseText = '';
    let success = false;

    try {
      const response = await fetch(SPANEL_API_URL, {
        method: 'POST',
        body: postParams,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      responseText = await response.text();
      console.log(`- SPanel API HTTP Status: ${response.status}`);
      console.log(`- Raw SPanel Response: ${responseText}`);

      let parsed;
      try { parsed = JSON.parse(responseText); } catch (e) {}

      if (parsed && (parsed.result === 'success' || parsed.status === 'success' || parsed.result === '1')) {
        success = true;
        const domain = parsed.data?.domain || `${acc.username}.cloud-02951c.managed-vps.net`;
        updateStmt.run('success', '', domain, domain, acc.username);
        console.log(`✅ SPanel Account Created Successfully: ${domain}`);
      } else if (responseText.includes('already exists') || responseText.includes('user exists')) {
        success = true;
        const domain = `${acc.username}.cloud-02951c.managed-vps.net`;
        updateStmt.run('success', 'Account already exists on SPanel server', domain, domain, acc.username);
        console.log(`✅ Account Already Exists on SPanel: ${domain}`);
      } else {
        updateStmt.run('failed', responseText, '', '', acc.username);
        console.error(`❌ SPanel API Error: ${responseText}`);
      }
    } catch (err) {
      console.error(`❌ Fetch Connection Error: ${err.message}`);
      updateStmt.run('failed', err.message, '', '', acc.username);
    }

    await sleep(1000);
  }

  console.log('\n=== FINISHED SPANEL API TRIGGER ===');
  db.close();
}

triggerSpanelApi().catch(console.error);
