import mailService from "./mailer.service";
import * as brevo from "@getbrevo/brevo";

interface EmailData {
  to: string;
  subject: string;
  html: string;
}

export async function sendMail(to: string, subject: string, html: string) {
  try {
    if (mailService.mailerPreference === "brevo" && mailService.brevoClient) {
      await sendWithBrevo({ to, subject, html });
    } else {
      await sendWithSMTP({ to, subject, html });
    }
    console.log("Email sent to dest: %s", to);
  } catch (mailError) {
    console.error("Error sending mail, %o", mailError);
    throw new Error("Error sending mail");
  }
}

async function sendWithSMTP(emailData: EmailData) {
  const mailOptions = {
    from: mailService.senderInfo.email,
    to: emailData.to,
    subject: emailData.subject,
    html: emailData.html,
  };

  await mailService.smtpTransporter.sendMail(mailOptions);
}

async function sendWithBrevo(emailData: EmailData) {
  const sendSmtpEmail = new brevo.SendSmtpEmail();

  sendSmtpEmail.sender = {
    name: mailService.senderInfo.name,
    email: mailService.senderInfo.email,
  };

  sendSmtpEmail.to = [{ email: emailData.to }];
  sendSmtpEmail.subject = emailData.subject;
  sendSmtpEmail.htmlContent = emailData.html;

  await mailService.brevoClient.sendTransacEmail(sendSmtpEmail);
}
