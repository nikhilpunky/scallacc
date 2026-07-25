const nodemailer = require('nodemailer');

async function testSmtp() {
  const config = {
    host: 'smtp.zoho.in',
    port: 465,
    secure: true, // SSL
    auth: {
      user: 'ceo@growitate.com',
      pass: 'pq1ykw0mALEG'
    }
  };

  console.log('Creating transporter with config:', {
    host: config.host,
    port: config.port,
    secure: config.secure,
    user: config.auth.user
  });

  const transporter = nodemailer.createTransport(config);

  const mailOptions = {
    from: '"Growitate CEO" <ceo@growitate.com>',
    to: 'n4nikhilkana@gmail.com',
    subject: 'SMTP Test Email - Growitate',
    text: 'This is a test email sent from the SMTP test script to verify Zoho Mail integration.',
    html: '<p>This is a test email sent from the SMTP test script to verify <strong>Zoho Mail</strong> integration.</p>'
  };

  try {
    console.log('Sending email...');
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
  } catch (error) {
    console.error('SMTP Error occurred:', error);
  }
}

testSmtp();
