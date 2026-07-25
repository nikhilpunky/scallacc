const fs = require('fs');
const path = require('path');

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

async function checkAccount() {
  const response = await fetch(SPANEL_API_URL, {
    method: 'POST',
    body: new URLSearchParams({
      token: SPANEL_API_TOKEN,
      action: 'accounts/listaccounts'
    }),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  
  const text = await response.text();
  const data = JSON.parse(text);
  
  const owners = new Set();
  (data.data || []).forEach(acc => {
    if (acc.owner) {
      owners.add(acc.owner);
    }
  });
  
  console.log('Owners found in listaccounts:', Array.from(owners));
  
  // Let's also print 10 sample account users
  console.log('Sample account users:', (data.data || []).slice(0, 10).map(a => ({ user: a.user, owner: a.owner, domain: a.domain })));
}

checkAccount().catch(console.error);
