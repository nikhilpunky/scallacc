const nodemailer = require('nodemailer');

async function testZohoSend() {
  const transporter = nodemailer.createTransport({
    host: 'smtp.zoho.in',
    port: 465,
    secure: true,
    auth: {
      user: 'ceo@growitate.com',
      pass: 'pq1ykw0mALEG'
    }
  });

  try {
    const info = await transporter.sendMail({
      from: '"DeploidX Support" <ceo@growitate.com>',
      to: 'n4nikhilkana@gmail.com',
      subject: 'Test Welcome Email from DeploidX',
      text: 'Hello, this is a test welcome email from DeploidX.',
      html: '<h3>Welcome to DeploidX!</h3><p>Your hosting account is ready.</p>'
    });
    console.log('[SUCCESS] Sent email! Message ID:', info.messageId);
  } catch (err) {
    console.error('[ERROR] Failed to send email:', err);
  }
}

testZohoSend();
