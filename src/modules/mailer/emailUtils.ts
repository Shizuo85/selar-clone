import { sendMail } from "./mailer.controller";
import { generateEmailTemplate } from "./templates/emailTemplate";

// Account Verification Email
export const sendVerificationEmail = async (
  email: string,
  fullname: string,
  otp: string
) => {
  const subject = "Verify Your Selar Clone Account";
  const body = generateEmailTemplate(
    "Account Verification",
    `<p>Hi <strong>${fullname}</strong>,</p>
     <p>Welcome to <strong>Selar Clone</strong>! Please verify your account using the code below:</p>
     <div style="
       background: #f8f9fa;
       border: 2px solid #5a0b4d;
       border-radius: 6px;
       padding: 20px;
       text-align: center;
       margin: 20px 0;
     ">
       <div style="
         font-size: 32px;
         font-weight: bold;
         color: #5a0b4d;
         letter-spacing: 4px;
       ">${otp}</div>
     </div>
     <p>This verification code will expire in <strong>15 minutes</strong>.</p>
     <p>If you didn't create this account, please ignore this email.</p>`
  );

  (async () => {
    try {
      await sendMail(email, subject, body);
      console.log(`[Selar Clone] Verification email sent to ${email}`);
    } catch (error: any) {
      console.error(
        `[Selar Clone] Failed to send verification email to ${email}:`,
        error.message
      );
    }
  })();
};

// Welcome Email (after verification)
export const sendWelcomeEmail = async (email: string, fullname: string) => {
  const subject = "Welcome to Selar Clone!";
  const body = generateEmailTemplate(
    "Welcome Aboard!",
    `<p>Hi <strong>${fullname}</strong>,</p>
     <p>Your account has been successfully verified!</p>
     <p>Welcome to <strong>Selar Clone</strong> - your digital marketplace for selling and buying digital products.</p>
     <p>You can now:</p>
     <ul style="color: #555; line-height: 1.8;">
       <li>Create and sell your digital products</li>
       <li>Browse and purchase from other creators</li>
       <li>Manage your account and earnings</li>
     </ul>
     <p>We're excited to have you in our community!</p>`
  );

  (async () => {
    try {
      await sendMail(email, subject, body);
      console.log(`[Selar Clone] Welcome email sent to ${email}`);
    } catch (error) {
      console.error(
        `[Selar Clone] Failed to send welcome email to ${email}:`,
        error
      );
    }
  })();
};

// Password Reset Email
export const sendPasswordResetEmail = async (
  email: string,
  fullname: string,
  otp: string
) => {
  const subject = "Reset Your Selar Clone Password";
  const body = generateEmailTemplate(
    "Password Reset Request",
    `<p>Hi <strong>${fullname}</strong>,</p>
     <p>We received a request to reset your Selar Clone password. Use the code below to reset it:</p>
     <div style="
       background: #f8f9fa;
       border: 2px solid #5a0b4d;
       border-radius: 6px;
       padding: 20px;
       text-align: center;
       margin: 20px 0;
     ">
       <div style="
         font-size: 32px;
         font-weight: bold;
         color: #5a0b4d;
         letter-spacing: 4px;
       ">${otp}</div>
     </div>
     <p>This reset code will expire in <strong>15 minutes</strong>.</p>
     <p>If you didn't request this password reset, please ignore this email or contact support if you're concerned.</p>`
  );

  (async () => {
    try {
      await sendMail(email, subject, body);
      console.log(`[Selar Clone] Password reset email sent to ${email}`);
    } catch (error) {
      console.error(
        `[Selar Clone] Failed to send password reset email to ${email}:`,
        error
      );
    }
  })();
};

// Password Changed Notification
export const sendPasswordChangedEmail = async (
  email: string,
  fullname: string
) => {
  const subject = "Password Successfully Changed";
  const body = generateEmailTemplate(
    "Password Updated",
    `<p>Hi <strong>${fullname}</strong>,</p>
     <p>✅ Your Selar Clone password has been successfully changed.</p>
     <p><strong>When:</strong> ${new Date().toLocaleString()}</p>
     <p>If you made this change, no further action is required.</p>
     <p>If you didn't change your password, please contact our support team immediately for assistance.</p>`
  );

  (async () => {
    try {
      await sendMail(email, subject, body);
      console.log(
        `[Selar Clone] Password changed notification sent to ${email}`
      );
    } catch (error) {
      console.error(
        `[Selar Clone] Failed to send password changed notification to ${email}:`,
        error
      );
    }
  })();
};

// Login Notification Email
export const sendLoginNotificationEmail = async (
  email: string,
  fullname: string,
  ip: string = "Unknown"
) => {
  const subject = "New Login to Your Selar Clone Account";
  const body = generateEmailTemplate(
    "Login Notification",
    `<p>Hi <strong>${fullname}</strong>,</p>
     <p>We detected a new login to your Selar Clone account:</p>
     <div style="
       background: #f8f9fa;
       border-left: 4px solid #5a0b4d;
       padding: 15px;
       margin: 20px 0;
     ">
       <p style="margin: 5px 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
       <p style="margin: 5px 0;"><strong>IP Address:</strong> ${ip}</p>
     </div>
     <p>If this was you, no action is needed.</p>
     <p>If you don't recognize this login, please change your password immediately and contact support.</p>`
  );

  (async () => {
    try {
      await sendMail(email, subject, body);
      console.log(`[Selar Clone] Login notification sent to ${email}`);
    } catch (error) {
      console.error(
        `[Selar Clone] Failed to send login notification to ${email}:`,
        error
      );
    }
  })();
};
