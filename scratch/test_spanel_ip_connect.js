const https = require('https');
const http = require('http');

const token = 'e5ece82f0d99d79f3fa6d8ebbaf4b165caf6e158';

async function testIp() {
  console.log('Testing SPanel API connection options...');

  const optionsList = [
    { name: 'HTTPS Domain', url: 'https://cloud-02951c.managed-vps.net/spanel/api.php' },
    { name: 'HTTP Domain', url: 'http://cloud-02951c.managed-vps.net/spanel/api.php' },
    { name: 'HTTPS IP', url: 'https://213.163.199.230/spanel/api.php', headers: { Host: 'cloud-02951c.managed-vps.net' } },
    { name: 'HTTP IP', url: 'http://213.163.199.230/spanel/api.php', headers: { Host: 'cloud-02951c.managed-vps.net' } }
  ];

  for (const opt of optionsList) {
    console.log(`\nTrying ${opt.name} (${opt.url})...`);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(opt.url, {
        method: 'POST',
        body: new URLSearchParams({
          token: token,
          action: 'accounts/listaccounts'
        }),
        headers: opt.headers || {},
        signal: controller.signal
      });
      clearTimeout(timer);
      const text = await response.text();
      console.log(`[SUCCESS] Response code ${response.status}: ${text.slice(0, 150)}`);
    } catch (err) {
      clearTimeout(timer);
      console.log(`[FAILED] ${opt.name}: ${err.message}`);
    }
  }
}

testIp();
