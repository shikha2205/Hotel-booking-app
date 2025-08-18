const nodemailer = require("nodemailer");

const sendMail = async ({ to, subject, text, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp-relay.brevo.com",
      port: 587,
      secure: false,
      auth: {
        user: "94f19a001@smtp-brevo.com",  // 👈 Use this (from Brevo panel)
        pass: "CUT5QVh40BAWwZ8f",          // 👈 Your SMTP key
      },
    });

    const mailOptions = {
      from: '"Booking Service" <94f19a001@smtp-brevo.com>', // use same login as sender
      to,
      subject,
      text,
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully");
  } catch (error) {
    console.error("❌ Error sending email:", error.message);
    throw error;
  }
};

module.exports = sendMail;
