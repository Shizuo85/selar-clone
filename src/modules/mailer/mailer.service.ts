import nodemailer from "nodemailer";
import * as brevo from "@getbrevo/brevo";

const {
  MAILER_PREFERENCE = "smtp",
  MAIL_USERNAME,
  MAIL_PASSWORD,
  BREVO_API_KEY,
  BREVO_SENDER_NAME,
  BREVO_SENDER_EMAIL,
} = process.env;

// Initialize SMTP transporter
const smtpTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: MAIL_USERNAME,
    pass: MAIL_PASSWORD,
  },
});

// Initialize Brevo client
let brevoClient: any = null;
if (MAILER_PREFERENCE === "brevo" && BREVO_API_KEY) {
  brevoClient = new brevo.TransactionalEmailsApi();
  brevoClient.setApiKey(
    brevo.TransactionalEmailsApiApiKeys.apiKey,
    BREVO_API_KEY
  );
}

export default {
  mailerPreference: MAILER_PREFERENCE,
  smtpTransporter,
  brevoClient,
  senderInfo: {
    name: BREVO_SENDER_NAME || "Selar Clone",
    email: BREVO_SENDER_EMAIL || MAIL_USERNAME,
  },
};
