import { Response, NextFunction } from "express";
import CustomRequest from "../../../lib/custom.request";
import paystackService from "../services/paystack.service";
import { Transaction, TransactionStatus } from "../models/Transaction";
import orderRepository from "../../order/repository/order.repository";
import { OrderStatus } from "../../order/models/Order";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import emailService from "../../mailer/services/email.service";
import { Product } from "../../product/models/Product";
import { User } from "../../user/models/User";
import crypto from "crypto";

class PaymentController {
  async initializePayment(
    req: CustomRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { orderId } = req.params;

      const order = await orderRepository.findById(orderId);
      if (!order) {
        throw ErrorHandler.notFound("Order not found");
      }

      if (order.status === OrderStatus.PAID) {
        throw ErrorHandler.badRequest("Order has already been paid");
      }

      const reference = paystackService.generateReference();

      await Transaction.create({
        orderId: order.id,
        reference,
        amount: order.amount,
        currency: order.currency,
        status: TransactionStatus.PENDING,
      });

      const paymentData = await paystackService.initializePayment({
        email: order.customerEmail,
        amount: paystackService.convertToKobo(order.amount),
        reference,
        metadata: {
          orderId: order.id,
          productId: order.productId,
          customerId: order.customerId,
          customerName: order.customerName,
        },
        callback_url: `${
          process.env.BACKEND_URL || "http://localhost:8080"
        }/api/payments/verify/${reference}`,
      });

      await orderRepository.update(order.id, { paymentReference: reference });

      res.status(200).json({
        status: true,
        message: "Payment initialized successfully",
        data: {
          authorization_url: paymentData.data.authorization_url,
          access_code: paymentData.data.access_code,
          reference: paymentData.data.reference,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyPayment(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      const reference = (req.query.reference || req.params.reference) as string;

      if (!reference) {
        throw ErrorHandler.badRequest("Payment reference is required");
      }

      console.log(`[Payment Verification] Reference: ${reference}`);

      const transaction = await Transaction.findOne({ where: { reference } });
      if (!transaction) {
        throw ErrorHandler.notFound("Transaction not found");
      }

      if (transaction.status === TransactionStatus.SUCCESS) {
        const order = await orderRepository.findById(transaction.orderId);

        if (order) {
          const product = await Product.findByPk(order.productId);

          if (product) {
            return res.status(200).json({
              status: true,
              message: "Payment already verified. Your order is confirmed.",
              data: {
                payment: {
                  reference: transaction.reference,
                  amount: `${order.currency} ${Number(
                    order.amount
                  ).toLocaleString()}`,
                  amountPaid: Number(order.amount),
                  currency: order.currency,
                  paymentMethod: transaction.channel || "card",
                  paidAt: transaction.paidAt?.toISOString(),
                  status: "SUCCESS",
                },
                order: {
                  orderId: order.id,
                  status: order.status,
                  customerName: order.customerName,
                  customerEmail: order.customerEmail,
                  downloadToken: order.downloadToken,
                },
                product: {
                  id: product.id,
                  title: product.title,
                  coverImage: product.coverImage,
                },
                downloadUrl: `${
                  process.env.BACKEND_URL || "http://localhost:8080"
                }/api/orders/download/${order.downloadToken}`,
              },
            });
          }
        }

        return res.status(200).json({
          status: true,
          message: "Payment already verified",
          data: {
            reference: transaction.reference,
            status: transaction.status,
          },
        });
      }

      const paymentData = await paystackService.verifyPayment(reference);

      if (paymentData.data.status === "success") {
        const downloadToken = crypto.randomBytes(32).toString("hex");
        const paidAt = new Date(paymentData.data.paid_at);

        // Update transaction
        await transaction.update({
          status: TransactionStatus.SUCCESS,
          channel: paymentData.data.channel,
          paidAt,
          gatewayResponse: paymentData.data.gateway_response,
          paystackData: paymentData.data,
        });

        await orderRepository.update(transaction.orderId, {
          status: OrderStatus.PAID,
          paidAt,
          downloadToken,
        });

        const order = await orderRepository.findById(transaction.orderId);

        if (order) {
          const product = await Product.findByPk(order.productId);
          const seller = await User.findByPk(order.sellerId);

          if (product) {
            emailService.sendPaymentSuccessEmail(order, product, downloadToken);

            if (seller) {
              emailService.sendSellerNotification(order, product, seller);
            }

            // Return clean, user-friendly response
            return res.status(200).json({
              status: true,
              message: "Payment successful! Your order has been confirmed.",
              data: {
                payment: {
                  reference: transaction.reference,
                  amount: `${order.currency} ${Number(
                    order.amount
                  ).toLocaleString()}`,
                  amountPaid: Number(order.amount),
                  currency: order.currency,
                  paymentMethod: paymentData.data.channel || "card",
                  paidAt: paidAt.toISOString(),
                  status: "SUCCESS",
                },
                order: {
                  orderId: order.id,
                  status: order.status,
                  customerName: order.customerName,
                  customerEmail: order.customerEmail,
                  downloadToken,
                },
                product: {
                  id: product.id,
                  title: product.title,
                  coverImage: product.coverImage,
                },
                downloadUrl: `${
                  process.env.BACKEND_URL || "http://localhost:8080"
                }/api/orders/download/${downloadToken}`,
              },
            });
          }
        }

        return res.status(200).json({
          status: true,
          message: "Payment verified successfully",
          data: {
            reference: transaction.reference,
            status: transaction.status,
          },
        });
      } else {
        await transaction.update({
          status: TransactionStatus.FAILED,
          gatewayResponse: paymentData.data.gateway_response,
          paystackData: paymentData.data,
        });

        await orderRepository.update(transaction.orderId, {
          status: OrderStatus.FAILED,
        });

        throw ErrorHandler.badRequest("Payment verification failed");
      }
    } catch (error) {
      next(error);
    }
  }

  async handleWebhook(req: CustomRequest, res: Response, next: NextFunction) {
    try {
      console.log("========== PAYSTACK WEBHOOK RECEIVED ==========");
      console.log("Headers:", JSON.stringify(req.headers, null, 2));
      console.log("Body:", JSON.stringify(req.body, null, 2));
      console.log("===============================================");

      const hash = crypto
        .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY || "")
        .update(JSON.stringify(req.body))
        .digest("hex");

      const signature = req.headers["x-paystack-signature"];

      console.log(`[Webhook] Calculated Hash: ${hash}`);
      console.log(`[Webhook] Received Signature: ${signature}`);

      if (hash !== signature) {
        console.error("[Webhook] Signature verification failed!");
        throw ErrorHandler.unauthorized("Invalid signature");
      }

      console.log("[Webhook] Signature verified successfully");

      const event = req.body;

      console.log(`[Webhook] Event Type: ${event.event}`);
      console.log(`[Webhook] Event Data:`, JSON.stringify(event.data, null, 2));

      if (event.event === "charge.success") {
        const { reference, status, paid_at, channel, gateway_response } =
          event.data;

        console.log(
          `[Webhook] Processing charge.success for reference: ${reference}`
        );
        console.log(`[Webhook] Payment status: ${status}`);

        const transaction = await Transaction.findOne({ where: { reference } });
        if (!transaction) {
          console.warn(
            `[Webhook] Transaction not found for reference: ${reference}`
          );
          return res.status(200).send("OK");
        }

        console.log(`[Webhook] Transaction found:`, {
          id: transaction.id,
          status: transaction.status,
          orderId: transaction.orderId,
          amount: transaction.amount,
        });

        if (transaction.status === TransactionStatus.SUCCESS) {
          console.log(`[Webhook] Transaction already processed, skipping`);
          return res.status(200).send("OK");
        }

        if (status === "success") {
          console.log(
            `[Webhook] Updating transaction and order to PAID status`
          );
          const downloadToken = crypto.randomBytes(32).toString("hex");

          await transaction.update({
            status: TransactionStatus.SUCCESS,
            channel,
            paidAt: new Date(paid_at),
            gatewayResponse: gateway_response,
            paystackData: event.data,
          });

          console.log(`[Webhook] Transaction updated successfully`);

          await orderRepository.update(transaction.orderId, {
            status: OrderStatus.PAID,
            paidAt: new Date(paid_at),
            downloadToken,
          });

          console.log(`[Webhook] Order updated to PAID status`);

          const order = await orderRepository.findById(transaction.orderId);

          if (order) {
            console.log(`[Webhook] Order found: ${order.id}`);
            const product = await Product.findByPk(order.productId);
            const seller = await User.findByPk(order.sellerId);

            if (product) {
              console.log(
                `[Webhook] Sending payment success email to: ${order.customerEmail}`
              );
              emailService.sendPaymentSuccessEmail(
                order,
                product,
                downloadToken
              );

              if (seller) {
                console.log(
                  `[Webhook] Sending seller notification to: ${seller.email}`
                );
                emailService.sendSellerNotification(order, product, seller);
              }
            } else {
              console.error(
                `[Webhook] Product not found for order: ${order.id}`
              );
            }
          } else {
            console.error(
              `[Webhook] Order not found for transaction: ${transaction.orderId}`
            );
          }

          console.log(
            `[Webhook] charge.success processing completed successfully`
          );
        } else {
          console.warn(`[Webhook] Payment status is not success: ${status}`);
        }
      } else {
        console.log(`[Webhook] Event type ${event.event} not handled`);
      }

      console.log(`[Webhook] Responding with 200 OK`);
      res.status(200).send("OK");
    } catch (error) {
      console.error("[Webhook] Error processing webhook:", error);
      console.error(
        "[Webhook] Error stack:",
        error instanceof Error ? error.stack : "No stack trace"
      );
      next(error);
    }
  }
}

export default new PaymentController();
