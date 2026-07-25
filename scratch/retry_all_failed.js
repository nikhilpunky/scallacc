const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const nodemailer = require('nodemailer');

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

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

function createEmailTemplate(clientName, panelUrl, username, password, serverIp, yourWebsite) {
  const emailHtml = `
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
  const textBody = `Hi ${clientName},\n\nWelcome to DeploidX! Your hosting account has been successfully set up.\n\nControl Panel Access:\nURL: ${panelUrl}\nUsername: ${username}\nPassword: ${password}\n\nName Servers:\nns1.cloud-02951c.managed-vps.net\nns2.cloud-02951c.managed-vps.net\n\nAlternative: A Record Pointing IP: ${serverIp} (Update A record if nameservers are not working/cannot be changed).\n\nBest regards,\nTeam DeploidX\n${yourWebsite}`;
  return { html: emailHtml, text: textBody };
}

async function sendWelcomeEmail(to, clientName, username, password, serverIp, yourWebsite) {
  const panelUrl = 'https://cloud-02951c.managed-vps.net/spanel/';
  const templates = createEmailTemplate(clientName, panelUrl, username, password, serverIp, yourWebsite);
  
  const info = await transporter.sendMail({
    from: `"DeploidX Support" <${process.env.SMTP_FROM}>`,
    to,
    subject: `Welcome to DeploidX, ${clientName}! Account Ready`,
    text: templates.text,
    html: templates.html
  });
  return info.messageId;
}

async function fetchSPanelAccounts() {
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
  return data.data || [];
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('Fetching all failed logs from database...');
  const failures = db.prepare("SELECT * FROM provisioning_logs WHERE spanelStatus = 'failed'").all();
  console.log(`Found ${failures.length} failed logs in total.`);
  if (failures.length === 0) {
    console.log('No failed logs to retry.');
    db.close();
    return;
  }

  console.log('Fetching live account list from SPanel...');
  const spanelAccounts = await fetchSPanelAccounts();
  console.log(`Retrieved ${spanelAccounts.length} live accounts from SPanel.`);

  for (let i = 0; i < failures.length; i++) {
    const log = failures[i];
    console.log(`\n[${i + 1}/${failures.length}] Retrying: ${log.clientName} (${log.to})`);
    
    // Check if there is already a successful deployment for this email
    const successfulDuplicate = db.prepare('SELECT id, username, domain FROM provisioning_logs WHERE LOWER(TRIM("to")) = ? AND spanelStatus = \'success\' AND id != ?').get(log.to.toLowerCase(), log.id);
    if (successfulDuplicate) {
      console.log(`- Skipping! Email ${log.to} is already successfully provisioned in another log (User: ${successfulDuplicate.username}, Domain: ${successfulDuplicate.domain}).`);
      // Optional: Delete or mark this redundant log, but for now we just delete it from DB to keep logs clean
      db.prepare('DELETE FROM provisioning_logs WHERE id = ?').run(log.id);
      console.log(`- Redundant failed log deleted.`);
      continue;
    }
    
    // Check if the username already exists on SPanel
    const liveMatch = spanelAccounts.find(acc => acc.user === log.username);
    
    let serverIp = '213.163.199.230';
    let autoDomain = '';
    let spanelStatus = 'success';
    let spanelError = '';
    
    if (liveMatch) {
      console.log(`- Account already exists on SPanel! Domain: ${liveMatch.domain}`);
      autoDomain = liveMatch.domain;
      serverIp = liveMatch.ip || serverIp;
    } else {
      console.log(`- Account does not exist on SPanel. Triggering accounts/wwwacct...`);
      
      let packageName = 'WordPressTurbolitePlan1Year';
      if (log.mangoName && (log.mangoName.toLowerCase().includes('4 year') || log.mangoName.toLowerCase().includes('4-year'))) {
        packageName = 'WordPressTurboPlan4Year';
      }
      
      const postDataParams = {
        token: SPANEL_API_TOKEN,
        action: 'accounts/wwwacct',
        username: log.username,
        password: log.password,
        quota: '10240',
        inodes: '10000',
        emails: '0',
        databases: '0',
        package: packageName
      };
      
      const postData = new URLSearchParams(postDataParams);
      postData.append('permissions[email]', 'all');
      postData.append('permissions[domain][]', 'domains');
      postData.append('permissions[domain][]', 'redirects');
      
      try {
        const response = await fetch(SPANEL_API_URL, {
          method: 'POST',
          body: postData,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        });
        
        const text = await response.text();
        const data = JSON.parse(text);
        
        if (data.result === 'success' || data.status === 'success') {
          serverIp = data.data?.ip || serverIp;
          autoDomain = data.data?.domain || '';
          console.log(`- SPanel Success! Domain: ${autoDomain}`);
        } else {
          let errStr = data.msg || data.message || 'SPanel creation failed';
          if (Array.isArray(errStr)) errStr = errStr.join(' ');
          if (typeof errStr === 'object') errStr = JSON.stringify(errStr);
          errStr = errStr.replace(/<[^>]*>?/gm, '');
          throw new Error(errStr);
        }
      } catch (err) {
        spanelStatus = 'failed';
        spanelError = err.message;
        console.error(`- SPanel Error: ${spanelError}`);
      }
    }
    
    if (spanelStatus === 'success') {
      let emailStatus = 'skipped';
      try {
        console.log(`- Sending welcome email to ${log.to}...`);
        const msgId = await sendWelcomeEmail(log.to, log.clientName, log.username, log.password, serverIp, autoDomain);
        emailStatus = 'sent';
        console.log(`- Welcome email sent successfully! Message ID: ${msgId}`);
      } catch (mailErr) {
        emailStatus = 'failed';
        console.error(`- Welcome email dispatch failed: ${mailErr.message}`);
      }
      
      // Update the database record to 'success'
      db.prepare(`
        UPDATE provisioning_logs 
        SET spanelStatus = 'success', 
            spanelError = '', 
            emailStatus = ?, 
            domain = ?, 
            yourWebsite = ?, 
            serverIp = ? 
        WHERE id = ?
      `).run(emailStatus, autoDomain, autoDomain, serverIp, log.id);
      
      console.log(`- Database record updated to success.`);
    } else {
      // Keep it as failed but update error log in database
      db.prepare(`
        UPDATE provisioning_logs 
        SET spanelError = ? 
        WHERE id = ?
      `).run(spanelError, log.id);
    }
    
    await sleep(3000);
  }
  
  console.log('\n--- Retry All Failures Completed ---');
  db.close();
}

run().catch(console.error);
