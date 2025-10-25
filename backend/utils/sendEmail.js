import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  // 1. Create a transporter
  // We'll use Mailtrap for development, but this can be configured for any service (Gmail, SendGrid, etc.)
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  // 2. Define the email options
  const mailOptions = {
    from: 'SemaChat Support <support@semachat.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    // html: // You can also send HTML content
  };

  // 3. Actually send the email
  try {
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('There was an error sending the email. Please try again later.');
  }
};

export default sendEmail;