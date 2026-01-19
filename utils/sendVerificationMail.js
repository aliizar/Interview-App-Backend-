import { EMAIL_USER } from "../config/env.js";
import { transporter } from "../config/mailer.js";

export const sendVerificationMail = async (email, token) => {
  const verifyUrl = `http://localhost:3000/auth/verify?token=${token}`;

  // Log verification URL for development
  console.log("🔗 Verification URL:", verifyUrl);

  const mailOptions = {
    from: `"Interview App" <${EMAIL_USER}>`,
    to: email,
    subject: "Verify your account",
    text: `Hello!\n\nPlease verify your account by visiting the following link:\n${verifyUrl}\n\nIf you did not request this, ignore this email.`,
    html: `
      <h2>Confirm your account</h2>
      <p>If this was you, click the button below:</p>
      <a href="${verifyUrl}"
         style="
           display:inline-block;
           padding:12px 24px;
           background-color:#4CAF50;
           color:#fff;
           text-decoration:none;
           border-radius:5px;
           font-weight:bold;
         ">
         It's me
      </a>
      <p>If the button doesn't work, copy and paste this link in your browser:</p>
      <a href="${verifyUrl}">${verifyUrl}</a>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent:", info.messageId);
  } catch (err) {
    console.error("❌ Error sending email:", err);
    throw err; // bubble up error to controller
  }
};
