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
  const postData = new URLSearchParams({
    token: SPANEL_API_TOKEN,
    action: 'accounts/listaccounts'
  });
  
  const response = await fetch(SPANEL_API_URL, {
    method: 'POST',
    body: postData,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  
  const text = await response.text();
  const data = JSON.parse(text);
  
  const matching = (data.data || []).filter(acc => 
    (acc.domain && acc.domain.includes('tstchg')) || 
    (acc.user && acc.user.includes('tstchg'))
  );
  console.log('All tstchg accounts and their domains:', matching);
}

checkAccount().catch(console.error);
