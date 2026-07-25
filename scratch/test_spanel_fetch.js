const fs = require('fs');
const path = require('path');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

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

async function test() {
  console.log('SPANEL_API_URL:', process.env.SPANEL_API_URL);
  try {
    const response = await fetch(process.env.SPANEL_API_URL, {
      method: 'POST',
      body: new URLSearchParams({
        token: process.env.SPANEL_API_TOKEN,
        action: 'accounts/listaccounts'
      })
    });
    const text = await response.text();
    console.log('Response text length:', text.length);
    console.log('Response head:', text.slice(0, 200));
  } catch (err) {
    console.error('FULL FETCH ERROR:', err);
    if (err.cause) {
      console.error('ERROR CAUSE:', err.cause);
    }
  }
}

test();
