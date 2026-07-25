import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { 
      to, 
      clientName, 
      panelUrl, 
      username, 
      password, 
      serverIp, 
      yourWebsite 
    } = await req.json();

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
          <p style="margin: 10px 0;"><strong>IP Address:</strong> <span style="font-family: monospace; background: #eee; padding: 2px 6px; border-radius: 4px;">${serverIp || '213.163.199.230'}</span></p>
          <p style="font-size: 14px; margin-bottom: 0; line-height: 1.5;">👉 If you cannot update nameservers or if they are not working, you can directly update the <strong>A Record</strong> of your domain to point to <strong>${serverIp || '213.163.199.230'}</strong> with your domain provider.</p>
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

    const info = await transporter.sendMail({
      from: `"DeploidX Support" <${process.env.SMTP_FROM}>`,
      to,
      subject: `Welcome to DeploidX, ${clientName}! Account Ready`,
      text: `Hi ${clientName},\n\nWelcome to DeploidX! Your hosting account has been successfully set up.\n\nControl Panel Access:\nURL: ${panelUrl}\nUsername: ${username}\nPassword: ${password}\n\nName Servers:\nns1.cloud-02951c.managed-vps.net\nns2.cloud-02951c.managed-vps.net\n\nAlternative: A Record Pointing IP: ${serverIp || '213.163.199.230'} (Update A record if nameservers are not working/cannot be changed).\n\nBest regards,\nTeam DeploidX\n${yourWebsite}`,
      html: emailHtml,
    });

    return NextResponse.json({ success: true, messageId: info.messageId });
  } catch (error: any) {
    console.error('SMTP Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send email' },
      { status: 500 }
    );
  }
}
