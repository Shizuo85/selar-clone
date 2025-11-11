/**
 * Order Repository Types and Interfaces
 */

import { OrderStatus } from "../models/Order";

export interface CreateOrderData {
  productId: string;
  customerId: string;
  sellerId: string;
  amount: number;
  currency?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  metadata?: Record<string, any>;
}

export interface OrderFilters {
  status?: OrderStatus;
  productId?: string;
  customerId?: string;
  sellerId?: string;
  startDate?: Date;
  endDate?: Date;
  sortBy?: string;
  order?: "ASC" | "DESC";
  page?: number;
  limit?: number;
}
