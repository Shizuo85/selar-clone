import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../../../database/connection";

// Order status enum
export enum OrderStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

// Order attributes interface
interface OrderAttributes {
  id: string;
  productId: string;
  customerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  paymentReference?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  metadata?: Record<string, any>;
  paidAt?: Date;
  downloadToken?: string;
  downloadCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface OrderCreationAttributes
  extends Optional<
    OrderAttributes,
    "id" | "status" | "currency" | "downloadCount" | "createdAt" | "updatedAt"
  > {}

class Order
  extends Model<OrderAttributes, OrderCreationAttributes>
  implements OrderAttributes
{
  public id!: string;
  public productId!: string;
  public customerId!: string;
  public sellerId!: string;
  public amount!: number;
  public currency!: string;
  public status!: OrderStatus;
  public paymentReference?: string;
  public customerName!: string;
  public customerEmail!: string;
  public customerPhone?: string;
  public metadata?: Record<string, any>;
  public paidAt?: Date;
  public downloadToken?: string;
  public downloadCount!: number;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Order.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "products",
        key: "id",
      },
    },
    customerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    sellerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "NGN",
    },
    status: {
      type: DataTypes.ENUM(...Object.values(OrderStatus)),
      allowNull: false,
      defaultValue: OrderStatus.PENDING,
    },
    paymentReference: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    customerEmail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    customerPhone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    downloadToken: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    downloadCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: "Order",
    tableName: "orders",
    timestamps: true,
  }
);

export { Order, OrderAttributes, OrderCreationAttributes };
