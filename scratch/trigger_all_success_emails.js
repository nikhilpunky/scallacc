const nodemailer = require('nodemailer');
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

const config = {
  host: 'smtp.zoho.in',
  port: 465,
  secure: true,
  auth: {
    user: 'ceo@growitate.com',
    pass: 'pq1ykw0mALEG'
  }
};

const transporter = nodemailer.createTransport(config);

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getEmailHtml(clientName, panelUrl, username, password, plan, domain, serverIp, yourWebsite) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your DeploidX Hosting Details</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #1e293b;">
  <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 20px 25px -5px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;">
    
    <!-- Gradient Header Banner -->
    <div style="background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 40px 30px; text-align: center; color: #ffffff;">
      <h1 style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.5px;">Deploid<span style="color: #60a5fa;">X</span></h1>
      <p style="margin: 8px 0 0 0; font-size: 16px; opacity: 0.9; font-weight: 500;">Premium Hosting Set Up Complete 🚀</p>
    </div>
    
    <!-- Welcome message -->
    <div style="padding: 40px 30px 20px 30px;">
      <h2 style="margin: 0 0 16px 0; font-size: 22px; font-weight: 700; color: #0f172a;">Hello ${clientName},</h2>
      <p style="margin: 0 0 24px 0; font-size: 16px; line-height: 1.6; color: #475569;">
        We are thrilled to welcome you to <strong>DeploidX</strong>! Your high-performance WordPress hosting account has been provisioned and is ready for development. Below, you will find your control panel credentials and pointing details.
      </p>
    </div>

    <!-- Credentials Card -->
    <div style="margin: 0 30px 24px 30px; padding: 24px; background-color: #f1f5f9; border-radius: 12px; border: 1px solid #e2e8f0;">
      <h3 style="margin: 0 0 16px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 700;">🔐 Control Panel Access</h3>
      
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; font-size: 15px; color: #475569; width: 120px; font-weight: 600; vertical-align: top;">Control Panel:</td>
          <td style="padding: 8px 0; font-size: 15px; color: #0f172a; font-weight: 700;"><a href="${panelUrl}" style="color: #3b82f6; text-decoration: none; word-break: break-all;">${panelUrl}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-size: 15px; color: #475569; font-weight: 600; vertical-align: middle;">Username:</td>
          <td style="padding: 8px 0; font-size: 15px; color: #0f172a; font-family: monospace; font-weight: 700;"><span style="background: #e2e8f0; padding: 4px 8px; border-radius: 4px;">${username}</span></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-size: 15px; color: #475569; font-weight: 600; vertical-align: middle;">Password:</td>
          <td style="padding: 8px 0; font-size: 15px; color: #0f172a; font-family: monospace; font-weight: 700;"><span style="background: #e2e8f0; padding: 4px 8px; border-radius: 4px;">${password}</span></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-size: 15px; color: #475569; font-weight: 600; vertical-align: top;">Plan:</td>
          <td style="padding: 8px 0; font-size: 15px; color: #0f172a; font-weight: 700;">${plan}</td>
        </tr>
      </table>
    </div>

    <!-- Domain pointing info -->
    <div style="margin: 0 30px 24px 30px; padding: 24px; background-color: #fbfbfe; border-radius: 12px; border: 1px solid #e0e7ff;">
      <h3 style="margin: 0 0 16px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #4f46e5; font-weight: 700;">🌐 Pointing Your Domain</h3>
      
      <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.5; color: #475569;">
        Please configure your domain provider to point your domain (<strong>${domain || '[No Domain Assigned]'}</strong>) to our servers using one of the following methods:
      </p>

      <div style="margin-bottom: 20px;">
        <h4 style="margin: 0 0 6px 0; font-size: 14px; color: #1e293b; font-weight: 600;">Method 1: Update Nameservers (Recommended)</h4>
        <div style="background-color: #eef2ff; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 14px; color: #4f46e5; font-weight: 600; line-height: 1.5;">
          • ns1.deploidx.com<br>
          • ns2.deploidx.com
        </div>
      </div>

      <div>
        <h4 style="margin: 0 0 6px 0; font-size: 14px; color: #1e293b; font-weight: 600;">Method 2: Point A Record</h4>
        <table style="width: 100%; border-collapse: collapse; background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
          <thead>
            <tr style="border-bottom: 1px solid #e2e8f0; text-align: left;">
              <th style="padding: 10px; font-size: 13px; color: #64748b; font-weight: 600;">Type</th>
              <th style="padding: 10px; font-size: 13px; color: #64748b; font-weight: 600;">Host</th>
              <th style="padding: 10px; font-size: 13px; color: #64748b; font-weight: 600;">Value / IP Address</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 10px; font-size: 14px; color: #0f172a; font-weight: 700; font-family: monospace;">A</td>
              <td style="padding: 10px; font-size: 14px; color: #0f172a; font-weight: 700; font-family: monospace;">@</td>
              <td style="padding: 10px; font-size: 14px; color: #3b82f6; font-weight: 700; font-family: monospace;">${serverIp}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Need help / Whatsapp banner -->
    <div style="margin: 0 30px 40px 30px; padding: 24px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 12px; color: #ffffff; text-align: center;">
      <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 700;">💬 Need Assistance?</h3>
      <p style="margin: 0 0 20px 0; font-size: 14px; opacity: 0.9; line-height: 1.5;">Our friendly support engineers are available 24/7 on WhatsApp to help you launch your site.</p>
      <a href="https://wa.me/919591849584" style="background-color: #ffffff; color: #059669; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">Chat on WhatsApp</a>
    </div>

    <!-- Footer -->
    <div style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #f1f5f9; color: #94a3b8; font-size: 13px; line-height: 1.5;">
      <p style="margin: 0 0 8px 0; font-weight: 600; color: #64748b;">DeploidX Hosting Services</p>
      <p style="margin: 0 0 16px 0;">Empowering web developers with lightning-fast cloud platforms.</p>
      <p style="margin: 0;">&copy; 2026 DeploidX. All rights reserved.</p>
      <p style="margin: 8px 0 0 0;"><a href="https://${yourWebsite}" style="color: #3b82f6; text-decoration: none;">${yourWebsite}</a></p>
    </div>

  </div>
</body>
</html>
  `;
}

async function triggerAll() {
  console.log('Fetching all successful SPanel accounts...');
  const rows = db.prepare(`
    SELECT id, "to", clientName, username, password, serverIp, panelUrl, yourWebsite, domain, mangoName, emailStatus
    FROM provisioning_logs 
    WHERE spanelStatus = 'success'
  `).all();
  
  console.log(`Found ${rows.length} successful accounts to process.`);
  
  const updateStmt = db.prepare('UPDATE provisioning_logs SET emailStatus = ? WHERE id = ?');

  for (let i = 0; i < rows.length; i++) {
    const acc = rows[i];
    console.log(`\n[${i + 1}/${rows.length}] Processing welcome email for ${acc.clientName} (${acc.to})...`);
    
    const clientName = acc.clientName || 'Client';
    const email = acc.to ? acc.to.trim() : '';
    
    if (!email || !email.includes('@')) {
      console.warn(`- Skipping invalid email address: "${email}"`);
      continue;
    }

    const username = acc.username;
    const password = acc.password;
    const plan = acc.mangoName || 'WordPress Hosting Plan';
    const domain = acc.domain || `${username}.deploidx.com`;
    const serverIp = acc.serverIp || '213.163.199.230';
    const panelUrl = acc.panelUrl || 'https://cloud-02951c.managed-vps.net/spanel/';
    const yourWebsite = acc.yourWebsite || 'deploidx.com';

    const mailOptions = {
      from: '"DeploidX Support" <ceo@growitate.com>',
      to: email,
      subject: `Welcome to DeploidX, ${clientName}! Your Hosting Details`,
      html: getEmailHtml(clientName, panelUrl, username, password, plan, domain, serverIp, yourWebsite)
    };

    try {
      console.log(`- Sending mail via Zoho SMTP to ${email}...`);
      const info = await transporter.sendMail(mailOptions);
      console.log(`- Success! MsgID: ${info.messageId}`);
      
      // Update database emailStatus to 'sent'
      if (acc.id) {
        updateStmt.run('sent', acc.id);
        console.log(`- SQLite database updated: id ${acc.id} marked as 'sent'`);
      } else {
        console.log(`- No database row ID available to update (migrated row)`);
      }
    } catch (error) {
      console.error(`- Failed to send email to ${email}:`, error.message);
      
      // Update database emailStatus to 'failed'
      if (acc.id) {
        updateStmt.run('failed', acc.id);
        console.log(`- SQLite database updated: id ${acc.id} marked as 'failed'`);
      }
    }

    // Delay 3 seconds between email dispatches to comply with provider limits and run slowly
    if (i < rows.length - 1) {
      console.log('Waiting 3 seconds before next dispatch...');
      await sleep(3000);
    }
  }

  console.log('\nAll email dispatches complete!');
  db.close();
}

triggerAll().catch(err => {
  console.error('Migration execution failed:', err);
  db.close();
});
