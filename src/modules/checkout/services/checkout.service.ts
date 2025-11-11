import { Product } from "../../product/models/Product";
import { User } from "../../user/models/User";
import orderRepository from "../../order/repository/order.repository";
import paystackService from "../../payment/services/paystack.service";
import emailService from "../../mailer/services/email.service";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import { CheckoutData } from "../types/checkout.types";
import {
  Transaction,
  TransactionStatus,
} from "../../payment/models/Transaction";

class CheckoutService {
  async processCheckout(data: CheckoutData) {
    const product = await Product.findByPk(data.productId);
    if (!product) {
      throw ErrorHandler.notFound("Product not found");
    }

    if (product.status !== "PUBLISHED") {
      throw ErrorHandler.badRequest("Product is not available for purchase");
    }

    let customerId = data.customerId;

    if (!customerId) {
      let customer = await User.findOne({
        where: { email: data.customerEmail },
      });

      if (!customer) {
        // Create guest user
        customer = await User.create({
          firstName: data.customerName.split(" ")[0],
          lastName: data.customerName.split(" ").slice(1).join(" ") || "",
          email: data.customerEmail,
          password: "", // Empty password for guest users
          isVerified: false,
          isGuest: true, // Mark as guest user
        });
      }

      customerId = customer.id;
    }

    const order = await orderRepository.create({
      productId: product.id,
      customerId,
      sellerId: product.sellerId,
      amount: product.price,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      metadata: data.metadata,
    });

    const reference = paystackService.generateReference();

    // Create transaction record
    await Transaction.create({
      orderId: order.id,
      reference,
      amount: product.price,
      currency: order.currency,
      status: TransactionStatus.PENDING,
    });

    const paymentData = await paystackService.initializePayment({
      email: data.customerEmail,
      amount: paystackService.convertToKobo(product.price),
      reference,
      metadata: {
        orderId: order.id,
        productId: product.id,
        customerId,
        customerName: data.customerName,
      },
      callback_url: `${
        process.env.BACKEND_URL || "http://localhost:8080"
      }/api/payments/verify/${reference}`,
    });

    await orderRepository.update(order.id, { paymentReference: reference });

    emailService.sendOrderConfirmation(order, product);

    return {
      order,
      payment: {
        authorization_url: paymentData.data.authorization_url,
        access_code: paymentData.data.access_code,
        reference: paymentData.data.reference,
      },
    };
  }
}

export default new CheckoutService();
