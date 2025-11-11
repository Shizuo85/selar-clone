export interface CheckoutData {
  productId: string;
  customerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  metadata?: Record<string, any>;
}
