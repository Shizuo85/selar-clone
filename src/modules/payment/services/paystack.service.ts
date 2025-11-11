import axios from "axios";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";
import {
  InitializePaymentData,
  PaystackInitializeResponse,
  PaystackVerifyResponse,
} from "../types/paystack.types";

class PaystackService {
  private readonly baseUrl = "https://api.paystack.co";
  private readonly secretKey: string;

  constructor() {
    this.secretKey = process.env.PAYSTACK_SECRET_KEY || "";
    if (!this.secretKey) {
      throw new Error(
        "PAYSTACK_SECRET_KEY is not defined in environment variables"
      );
    }
  }

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.secretKey}`,
      "Content-Type": "application/json",
    };
  }

  async initializePayment(
    data: InitializePaymentData
  ): Promise<PaystackInitializeResponse> {
    try {
      const response = await axios.post<PaystackInitializeResponse>(
        `${this.baseUrl}/transaction/initialize`,
        data,
        { headers: this.getHeaders() }
      );

      if (!response.data.status) {
        throw ErrorHandler.badRequest(
          response.data.message || "Failed to initialize payment"
        );
      }

      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw ErrorHandler.badRequest(
          error.response.data?.message ||
            "Failed to initialize payment with Paystack"
        );
      }
      throw ErrorHandler.serverError("Payment service unavailable");
    }
  }

  async verifyPayment(reference: string): Promise<PaystackVerifyResponse> {
    try {
      const response = await axios.get<PaystackVerifyResponse>(
        `${this.baseUrl}/transaction/verify/${reference}`,
        { headers: this.getHeaders() }
      );

      if (!response.data.status) {
        throw ErrorHandler.badRequest(
          response.data.message || "Failed to verify payment"
        );
      }

      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw ErrorHandler.badRequest(
          error.response.data?.message ||
            "Failed to verify payment with Paystack"
        );
      }
      throw ErrorHandler.serverError(
        "Payment verification service unavailable"
      );
    }
  }

  generateReference(): string {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `SELAR-${timestamp}-${randomStr}`;
  }

  convertToKobo(amount: number): number {
    return Math.round(amount * 100);
  }

  convertToNaira(amount: number): number {
    return amount / 100;
  }
}

export default new PaystackService();
