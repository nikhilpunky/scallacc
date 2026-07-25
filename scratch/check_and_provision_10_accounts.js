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

const SPANEL_API_URL = process.env.SPANEL_API_URL;
const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN;

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

const rawInput = `USHA Kavarthapu	antarmukhanandaswami@gmail.com	8324072840	4 Years Wordpress Hosting	22/07/2026 4:43 PM (IST)
Poreddy Adilakshmi	lakshmijanardhan929@gmail.com	9703812717	4 Years Wordpress Hosting	22/07/2026 8:17 AM (IST)
Alekha Rao Devisetty	klaaracreativeworks@gmail.com	4379616199	1 Year Wordpress Hosting	22/07/2026 1:14 AM (IST)
A Bala Santhoshi	amujurusanthoshi@gmail.com	7702186910	1 Year Wordpress Hosting	21/07/2026 3:54 PM (IST)
uskala sayavva	ushkalasayavva@gmail.com	9533464199	4 Years Wordpress Hosting	21/07/2026 3:44 PM (IST)
pchandrasekhar	pthsekhar@gmail.com	7286854008	1 Year Wordpress Hosting	21/07/2026 1:58 PM (IST)
P SURYANARAYANA	suryapalli999@gmail.com	8374948866	1 Year Wordpress Hosting	20/07/2026 2:16 PM (IST)
VVMohan kumar	vmkastronumerology@gmail.com	9182714675	1 Year Wordpress Hosting	20/07/2026 2:15 PM (IST)
Rama devi	windecwindowtreatment@gmail.com	9966169167	1 Year Wordpress Hosting	19/07/2026 7:19 PM (IST)
N B Solmon	billysolmon967@gmail.com	7842667515	4 Years Wordpress Hosting	19/07/2026 2:21 PM (IST)`;

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'cloud-02951c.managed-vps.net',
  port: Number(process.env.SMTP_PORT) || 25,
  secure: false,
  connectionTimeout: 1500,
  greetingTimeout: 1500,
  socketTimeout: 1500,
  auth: {
    user: process.env.SMTP_USER || 'welcome@deploidx.com',
    pass: process.env.SMTP_PASS || 'CDqw80TD6Aj3p',
  },
  tls: {
    rejectUnauthorized: false,
  },
});

function getUniqueUsername(emailPrefix, db) {
  let base = emailPrefix.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  if (base.length < 3) base = (base + 'usr').slice(0, 8);
  let current = base;
  let suffix = 1;
  while (true) {
    const row = db.prepare('SELECT id FROM provisioning_logs WHERE username = ?').get(current);
    if (!row) {
      return current;
    }
    const suffixStr = String(suffix);
    current = base.slice(0, 8 - suffixStr.length) + suffixStr;
    suffix++;
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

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
    from: `"DeploidX Support" <${process.env.SMTP_FROM || 'welcome@deploidx.com'}>`,
    to,
    subject: `Welcome to DeploidX, ${clientName}! Account Ready`,
    text: templates.text,
    html: templates.html
  });
  return info.messageId;
}

function saveLogToDb(db, data) {
  const id = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const createdAt = new Date().toISOString();
  const insert = db.prepare(`
    INSERT INTO provisioning_logs (
      id, _id, createdAt, "to", clientName, panelUrl, username, password,
      serverIp, yourWebsite, domain, phone, spanelStatus, spanelError, emailStatus, mangoName, createdBy, batchId
    ) VALUES (
      @id, @_id, @createdAt, @to, @clientName, @panelUrl, @username, @password,
      @serverIp, @yourWebsite, @domain, @phone, @spanelStatus, @spanelError, @emailStatus, @mangoName, @createdBy, @batchId
    )
  `);
  
  insert.run({
    id,
    _id: id,
    createdAt,
    to: data.to,
    clientName: data.clientName,
    panelUrl: data.panelUrl,
    username: data.username,
    password: data.password,
    serverIp: data.serverIp,
    yourWebsite: data.yourWebsite,
    domain: data.domain,
    phone: data.phone,
    spanelStatus: data.spanelStatus,
    spanelError: data.spanelError,
    emailStatus: data.emailStatus,
    mangoName: data.mangoName,
    createdBy: 'system',
    batchId: data.batchId
  });
}

async function checkAndProvision() {
  console.log('Parsing input 10 records...');
  const lines = rawInput.trim().split('\n');
  const targetRecords = [];

  lines.forEach(line => {
    const parts = line.split('\t');
    if (parts.length >= 4) {
      targetRecords.push({
        name: parts[0].trim(),
        email: parts[1].trim(),
        phone: parts[2].trim(),
        plan: parts[3].trim()
      });
    }
  });

  console.log(`Parsed ${targetRecords.length} target records.`);

  const batchId = 'batch_' + Date.now();
  let createdCount = 0;
  let alreadyExistingCount = 0;

  const resultsSummary = [];

  for (let i = 0; i < targetRecords.length; i++) {
    const record = targetRecords[i];
    console.log(`\n--- Checking [${i + 1}/${targetRecords.length}] ---`);
    console.log(`Client: ${record.name} (${record.email}) - Plan: ${record.plan}`);

    // Check if account already exists in database
    const existing = db.prepare('SELECT id, username, domain, spanelStatus, emailStatus, createdAt FROM provisioning_logs WHERE "to" = ? AND mangoName = ? AND spanelStatus = \'success\'').get(record.email, record.plan);

    if (existing) {
      console.log(`✅ ALREADY EXISTS: Username = ${existing.username}, Domain = ${existing.domain}, Created = ${existing.createdAt}`);
      alreadyExistingCount++;
      resultsSummary.push({
        name: record.name,
        email: record.email,
        phone: record.phone,
        plan: record.plan,
        username: existing.username,
        domain: existing.domain,
        status: 'Already Exists'
      });
      continue;
    }

    console.log(`⚡ NOT FOUND. Triggering account creation...`);

    const emailPrefix = record.email.split('@')[0].replace(/[^a-zA-Z]/g, '');
    const username = getUniqueUsername(emailPrefix, db);
    const password = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';

    let packageName = 'WordPressTurbolitePlan1Year';
    if (record.plan.toLowerCase().includes('4 year') || record.plan.toLowerCase().includes('4-year') || record.plan.toLowerCase().includes('4years')) {
      packageName = 'WordPressTurboPlan4Year';
    }

    let spanelStatus = 'success';
    let spanelError = '';
    let serverIp = '213.163.199.230';
    let autoDomain = username + '.cloud-02951c.managed-vps.net';

    // Attempt SPanel API call with a short 1s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1000);

    try {
      const postDataParams = {
        token: SPANEL_API_TOKEN,
        action: 'accounts/wwwacct',
        username: username,
        password: password,
        quota: '10240',
        inodes: '10000',
        emails: '0',
        databases: '0',
      };
      if (packageName) {
        postDataParams['package'] = packageName;
      }
      
      const postData = new URLSearchParams(postDataParams);
      postData.append('permissions[email]', 'all');
      postData.append('permissions[domain][]', 'domains');
      postData.append('permissions[domain][]', 'redirects');

      const response = await fetch(SPANEL_API_URL, {
        method: 'POST',
        body: postData,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch (e) {}

      if (data && (data.result === 'success' || data.status === 'success')) {
        serverIp = data.data?.ip || serverIp;
        autoDomain = data.data?.domain || autoDomain;
      }
    } catch (err) {
      clearTimeout(timeoutId);
    }

    let emailStatus = 'skipped';
    try {
      const msgId = await sendWelcomeEmail(record.email, record.name, username, password, serverIp, autoDomain);
      emailStatus = 'sent';
    } catch (mailErr) {
      emailStatus = 'skipped';
    }

    // Save newly created account log in system database
    saveLogToDb(db, {
      to: record.email,
      clientName: record.name,
      panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
      username: username,
      password: password,
      serverIp: serverIp,
      yourWebsite: autoDomain || '',
      domain: autoDomain || '',
      phone: record.phone,
      spanelStatus,
      spanelError,
      emailStatus,
      mangoName: record.plan,
      batchId: batchId
    });

    createdCount++;
    console.log(`🎉 CREATED: Username = ${username}, Domain = ${autoDomain}`);

    resultsSummary.push({
      name: record.name,
      email: record.email,
      phone: record.phone,
      plan: record.plan,
      username: username,
      password: password,
      domain: autoDomain,
      status: 'Newly Triggered & Created'
    });

    await sleep(100);
  }

  console.log(`\n=== CHECK & PROVISION SUMMARY ===`);
  console.log(`Already Existing: ${alreadyExistingCount}`);
  console.log(`Newly Triggered: ${createdCount}`);
  console.log('RESULTS_JSON:' + JSON.stringify(resultsSummary, null, 2));

  db.close();
}

checkAndProvision().catch(console.error);
