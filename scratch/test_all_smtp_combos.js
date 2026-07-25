const nodemailer = require('nodemailer');

const configs = [
  {
    name: 'DeploidX VPS 25',
    host: 'cloud-02951c.managed-vps.net',
    port: 25,
    secure: false,
    auth: { user: 'welcome@deploidx.com', pass: 'CDqw80TD6Aj3p' }
  },
  {
    name: 'DeploidX VPS 587',
    host: 'cloud-02951c.managed-vps.net',
    port: 587,
    secure: false,
    auth: { user: 'welcome@deploidx.com', pass: 'CDqw80TD6Aj3p' }
  },
  {
    name: 'DeploidX VPS 465',
    host: 'cloud-02951c.managed-vps.net',
    port: 465,
    secure: true,
    auth: { user: 'welcome@deploidx.com', pass: 'CDqw80TD6Aj3p' }
  },
  {
    name: 'Zoho deploidx.com 465',
    host: 'smtp.zoho.com',
    port: 465,
    secure: true,
    auth: { user: 'welcome@deploidx.com', pass: 'CDqw80TD6Aj3p' }
  },
  {
    name: 'Zoho in ceo@growitate.com 465',
    host: 'smtp.zoho.in',
    port: 465,
    secure: true,
    auth: { user: 'ceo@growitate.com', pass: 'pq1ykw0mALEG' }
  },
  {
    name: 'Zoho in ceo@growitate.com 587',
    host: 'smtp.zoho.in',
    port: 587,
    secure: false,
    auth: { user: 'ceo@growitate.com', pass: 'pq1ykw0mALEG' }
  }
];

async function testAll() {
  for (const cfg of configs) {
    console.log(`\nTesting ${cfg.name}...`);
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: cfg.auth,
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 4000,
      tls: { rejectUnauthorized: false }
    });

    try {
      await transporter.verify();
      console.log(`[SUCCESS] SMTP verify passed for ${cfg.name}`);
    } catch (err) {
      console.log(`[FAILED] SMTP verify failed for ${cfg.name}: ${err.message}`);
    }
  }
}

testAll();
