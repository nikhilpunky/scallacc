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

async function run() {
  try {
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
    const data = await response.json();
    if (data.data) {
      console.log(`Found ${data.data.length} accounts on SPanel.`);
      fs.writeFileSync('scratch/spanel_accounts_raw.json', JSON.stringify(data.data, null, 2));
      console.log('Saved to scratch/spanel_accounts_raw.json');
    } else {
      console.log('No data returned from SPanel API', data);
    }
  } catch (err) {
    console.error('Error calling SPanel API:', err.message);
  }
}

run().catch(console.error);
