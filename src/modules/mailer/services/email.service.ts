import { sendMail } from "../mailer.controller";
import { generateEmailTemplate } from "../templates/emailTemplate";
import { Order } from "../../order/models/Order";
import { Product } from "../../product/models/Product";
import { User } from "../../user/models/User";

class EmailService {
  async sendOrderConfirmation(order: Order, product: Product) {
    try {
      const subject = "Order Confirmation - Payment Pending";
      const body = generateEmailTemplate(
        "Order Confirmation",
        `<p>Hi <strong>${order.customerName}</strong>,</p>
         <p>Thank you for your order! We've received your order and it's being processed.</p>
         <div style="
           background: #f8f9fa;
           border-left: 4px solid #5a0b4d;
           padding: 15px;
           margin: 20px 0;
         ">
           <p style="margin: 5px 0;"><strong>Product:</strong> ${
             product.title
           }</p>
           <p style="margin: 5px 0;"><strong>Amount:</strong> ₦${order.amount.toLocaleString()}</p>
           <p style="margin: 5px 0;"><strong>Order ID:</strong> ${order.id}</p>
         </div>
         <p>Please complete your payment to access your digital product.</p>`
      );

      await sendMail(order.customerEmail, subject, body);
      console.log(
        `[Selar Clone] Order confirmation sent to ${order.customerEmail}`
      );
    } catch (error) {
      console.error("Failed to send order confirmation email:", error);
    }
  }

  async sendPaymentSuccessEmail(
    order: Order,
    product: Product,
    downloadToken: string
  ) {
    try {
      const downloadUrl = `${process.env.FRONTEND_URL}/download/${downloadToken}`;
      const subject = "Payment Successful - Download Your Product";

      const body = generateEmailTemplate(
        "Payment Successful! 🎉",
        `<div style="text-align: center; margin: 20px 0;">
           
         </div>
         <p>Hi <strong>${order.customerName}</strong>,</p>
         <p>Your payment has been confirmed! Thank you for your purchase.</p>
         <div style="
           background: #f8f9fa;
           border-left: 4px solid #4CAF50;
           padding: 15px;
           margin: 20px 0;
         ">
           <p style="margin: 5px 0;"><strong>Product:</strong> ${
             product.title
           }</p>
           <p style="margin: 5px 0;"><strong>Amount Paid:</strong> ₦${order.amount.toLocaleString()}</p>
           <p style="margin: 5px 0;"><strong>Order ID:</strong> ${order.id}</p>
         </div>
         <p>You can now download your digital product:</p>
         <div style="text-align: center; margin: 30px 0;">
           <a href="${downloadUrl}" style="
             background: linear-gradient(135deg, #5a0b4d 0%, #7a1560 100%);
             color: white;
             padding: 14px 40px;
             text-decoration: none;
             border-radius: 6px;
             display: inline-block;
             font-weight: 600;
             font-size: 16px;
           ">Download Now</a>
         </div>
         <p style="font-size: 12px; color: #6c757d; margin-top: 20px;">
           Or copy this link: <a href="${downloadUrl}" style="color: #5a0b4d;">${downloadUrl}</a>
         </p>`
      );

      await sendMail(order.customerEmail, subject, body);
      console.log(
        `[Selar Clone] Payment success email sent to ${order.customerEmail}`
      );
    } catch (error) {
      console.error("Failed to send payment success email:", error);
    }
  }

  async sendSellerNotification(order: Order, product: Product, seller: User) {
    try {
      const sellerName =
        `${seller.firstName} ${seller.lastName}`.trim() || "Seller";
      const subject = "New Sale - You Made Money! 🎉";

      const body = generateEmailTemplate(
        "New Sale! 🎉",
        `<p>Hi <strong>${sellerName}</strong>,</p>
         <p>Great news! You just made a sale.</p>
         <div style="text-align: center; margin: 30px 0;">
           <div style="
             font-size: 42px;
             color: #4CAF50;
             font-weight: bold;
           ">₦${order.amount.toLocaleString()}</div>
         </div>
         <div style="
           background: #f8f9fa;
           border-left: 4px solid #5a0b4d;
           padding: 15px;
           margin: 20px 0;
         ">
           <p style="margin: 5px 0;"><strong>Product:</strong> ${
             product.title
           }</p>
           <p style="margin: 5px 0;"><strong>Amount:</strong> ₦${order.amount.toLocaleString()}</p>
           <p style="margin: 5px 0;"><strong>Customer:</strong> ${
             order.customerName
           } (${order.customerEmail})</p>
           <p style="margin: 5px 0;"><strong>Order ID:</strong> ${order.id}</p>
         </div>
         <p>Keep up the great work!</p>`
      );

      await sendMail(seller.email, subject, body);
      console.log(`[Selar Clone] Seller notification sent to ${seller.email}`);
    } catch (error) {
      console.error("Failed to send seller notification email:", error);
    }
  }
}

export default new EmailService();
