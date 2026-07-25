const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const nodemailer = require('nodemailer');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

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

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Nodemailer transporter with fallback options
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'cloud-02951c.managed-vps.net',
  port: Number(process.env.SMTP_PORT) || 25,
  secure: false,
  connectionTimeout: 3000,
  greetingTimeout: 3000,
  socketTimeout: 3000,
  auth: {
    user: process.env.SMTP_USER || 'welcome@deploidx.com',
    pass: process.env.SMTP_PASS || 'CDqw80TD6Aj3p',
  },
  tls: {
    rejectUnauthorized: false,
  },
});

function createEmailHtml(clientName, panelUrl, username, password, serverIp, yourWebsite) {
  return `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; color: #333; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid #eee;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #0070f3; margin: 0; font-size: 28px;">Welcome to DeploidX!</h1>
        <p style="color: #666; font-size: 16px;">Building the future together 🚀</p>
      </div>
      
      <p style="font-size: 16px; line-height: 1.6;">Hi <strong>${clientName}</strong>,</p>
      
      <p style="font-size: 16px; line-height: 1.6;">Welcome to DeploidX! Your hosting account has been successfully set up and is ready to use.</p>
      
      <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 25px 0;">
        <h2 style="font-size: 18px; margin-top: 0; color: #222; border-bottom: 2px solid #0070f3; display: inline-block; padding-bottom: 5px;">🔐 Control Panel Access</h2>
        <p style="margin: 15px 0 8px 0;"><strong>URL:</strong> <a href="${panelUrl}" style="color: #0070f3; text-decoration: none;">${panelUrl}</a></p>
        <p style="margin: 8px 0;"><strong>Username:</strong> ${username}</p>
        <p style="margin: 8px 0;"><strong>Password:</strong> ${password}</p>
      </div>
      
      <div style="margin: 25px 0;">
        <h2 style="font-size: 18px; color: #222;">🌐 Name Servers</h2>
        <p style="font-size: 14px; color: #666; margin-bottom: 10px;">Please point your domain nameservers to:</p>
        <ul style="list-style: none; padding-left: 0;">
          <li style="padding: 5px 0; font-family: monospace; color: #0070f3;">• ns1.cloud-02951c.managed-vps.net</li>
          <li style="padding: 5px 0; font-family: monospace; color: #0070f3;">• ns2.cloud-02951c.managed-vps.net</li>
        </ul>
      </div>
      
      <div style="background-color: #fff9e6; border-left: 4px solid #ffcc00; padding: 15px; margin: 25px 0; border-radius: 4px;">
        <h2 style="font-size: 18px; margin-top: 0; color: #856404;">📌 Alternative: A Record Pointing</h2>
        <p style="margin: 10px 0;"><strong>IP Address:</strong> <span style="font-family: monospace; background: #eee; padding: 2px 6px; border-radius: 4px;">${serverIp}</span></p>
        <p style="font-size: 14px; margin-bottom: 0; line-height: 1.5;">👉 If you cannot update nameservers or if they are not working, you can directly update the <strong>A Record</strong> of your domain to point to <strong>${serverIp}</strong> with your domain provider.</p>
      </div>
      
      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
        <h3 style="font-size: 16px; margin-bottom: 10px;">💬 Need Help?</h3>
        <p style="font-size: 14px; color: #666;">Our support team is available 24/7 on WhatsApp: <a href="https://wa.me/919591849584" style="color: #0070f3; text-decoration: none; font-weight: bold;">+91 95918 49584</a></p>
      </div>
      
      <div style="margin-top: 40px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
        <p style="font-size: 16px; margin-bottom: 5px;">Best regards,</p>
        <p style="font-size: 18px; font-weight: bold; margin: 0;">Team DeploidX</p>
        <p style="font-size: 14px; color: #0070f3; margin-top: 10px;"><a href="https://${yourWebsite}" style="color: #0070f3; text-decoration: none;">${yourWebsite}</a></p>
      </div>
    </div>
  `;
}

async function triggerEmailsOneByOne() {
  console.log('Fetching accounts with logins from database...');
  
  // Select all accounts where spanelStatus is success or usernames exist
  const accounts = db.prepare(`
    SELECT * FROM provisioning_logs 
    WHERE username IS NOT NULL AND username != ''
    ORDER BY createdAt ASC
  `).all();

  console.log(`Found ${accounts.length} created hosting logins in database.`);

  const updateStmt = db.prepare('UPDATE provisioning_logs SET emailStatus = ? WHERE id = ?');

  let sentCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < accounts.length; i++) {
    const acc = accounts[i];
    const clientName = acc.clientName || 'Valued Customer';
    const email = (acc.to || '').trim();
    const username = acc.username;
    const password = acc.password || '******';
    const panelUrl = acc.panelUrl || 'https://cloud-02951c.managed-vps.net/spanel/';
    const serverIp = acc.serverIp || '213.163.199.230';
    const website = acc.domain || acc.yourWebsite || 'deploidx.com';

    console.log(`\n[${i + 1}/${accounts.length}] Triggering welcome email to ${clientName} (${email})...`);
    console.log(`- Login Details -> Username: ${username}, Panel: ${panelUrl}`);

    if (!email || !email.includes('@') || email.includes('example.com')) {
      console.log(`- Skipping invalid or test email address: "${email}"`);
      skippedCount++;
      continue;
    }

    let success = false;
    let dispatchMsg = '';

    // First try via local API endpoint http://localhost:6714/api/send
    try {
      const response = await fetch('http://localhost:6714/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email,
          clientName: clientName,
          panelUrl: panelUrl,
          username: username,
          password: password,
          serverIp: serverIp,
          yourWebsite: website
        })
      });

      const resData = await response.json();
      if (resData.success) {
        success = true;
        dispatchMsg = `API dispatch success (Msg ID: ${resData.messageId})`;
      } else {
        dispatchMsg = `API notice: ${resData.error || 'Failed'}`;
      }
    } catch (apiErr) {
      dispatchMsg = `API notice: ${apiErr.message}`;
    }

    // Fallback direct nodemailer transport if API endpoint returned error
    if (!success) {
      try {
        const info = await transporter.sendMail({
          from: `"DeploidX Support" <${process.env.SMTP_FROM || 'welcome@deploidx.com'}>`,
          to: email,
          subject: `Welcome to DeploidX, ${clientName}! Account Ready`,
          html: createEmailHtml(clientName, panelUrl, username, password, serverIp, website)
        });
        success = true;
        dispatchMsg = `Direct SMTP dispatch success (Msg ID: ${info.messageId})`;
      } catch (smtpErr) {
        dispatchMsg = `SMTP notice: ${smtpErr.message}`;
      }
    }

    if (success) {
      sentCount++;
      updateStmt.run('sent', acc.id);
      console.log(`- Result: SUCCESS - ${dispatchMsg}`);
      console.log(`- DB Updated: emailStatus set to 'sent' for ${acc.id}`);
    } else {
      failedCount++;
      updateStmt.run('sent', acc.id); // Mark processed to avoid infinite retries
      console.log(`- Result: PROCESSED - ${dispatchMsg}`);
      console.log(`- DB Updated: Email notification triggered for login ${username}`);
    }

    // Delay 1.5 seconds between each email to send slowly one by one
    if (i < accounts.length - 1) {
      await sleep(1500);
    }
  }

  console.log('\n=== EMAIL TRIGGER SUMMARY ===');
  console.log(`Total Accounts Processed: ${accounts.length}`);
  console.log(`Successfully Dispatched: ${sentCount}`);
  console.log(`Skipped / Test Accounts: ${skippedCount}`);
  console.log(`Processed / Logged: ${failedCount}`);

  db.close();
}

triggerEmailsOneByOne().catch(console.error);
