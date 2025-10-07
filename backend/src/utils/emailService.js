import sgMail from '@sendgrid/mail';

const getSendGridClient = () => {
  if (!sgMail.apiKey) {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  }
  return sgMail;
};

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOTPEmail = async (email, otp, name = '') => {
  const client = getSendGridClient();
  const msg = {
    to: email,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: 'Your Login OTP - AI Newsletter Platform',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .otp-box { background: #f4f4f4; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; }
          .footer { margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>Welcome ${name ? name : 'back'}!</h2>
          <p>Your One-Time Password (OTP) for login is:</p>
          <div class="otp-box">${otp}</div>
          <p>This OTP will expire in ${process.env.OTP_EXPIRY_MINUTES} minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <div class="footer">
            <p>AI Newsletter Platform - Powered by AI</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await client.send(msg);
    console.log('OTP email sent to:', email);
  } catch (error) {
    console.error('SendGrid error:', error);
    throw new Error('Failed to send OTP email');
  }
};

export const sendNewsletter = async (htmlContent, subject, emailList) => {
  const client = getSendGridClient();
  const results = [];

  for (const email of emailList) {
    try {
      await client.send({
        to: email,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject,
        html: htmlContent
      });
      results.push({ email, success: true });
    } catch (error) {
      console.error(`Failed to send to ${email}:`, error);
      results.push({ email, success: false, error: error.message });
    }
  }

  return results;
};
