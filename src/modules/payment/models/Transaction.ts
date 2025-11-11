import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../../../database/connection";

// Transaction status enum
export enum TransactionStatus {
  PENDING = "PENDING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  ABANDONED = "ABANDONED",
}

// Transaction attributes interface
interface TransactionAttributes {
  id: string;
  orderId: string;
  reference: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  channel?: string;
  paidAt?: Date;
  gatewayResponse?: string;
  paystackData?: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TransactionCreationAttributes
  extends Optional<
    TransactionAttributes,
    "id" | "status" | "createdAt" | "updatedAt"
  > {}

class Transaction
  extends Model<TransactionAttributes, TransactionCreationAttributes>
  implements TransactionAttributes
{
  public id!: string;
  public orderId!: string;
  public reference!: string;
  public amount!: number;
  public currency!: string;
  public status!: TransactionStatus;
  public channel?: string;
  public paidAt?: Date;
  public gatewayResponse?: string;
  public paystackData?: Record<string, any>;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Transaction.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "orders",
        key: "id",
      },
    },
    reference: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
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
      type: DataTypes.ENUM(...Object.values(TransactionStatus)),
      allowNull: false,
      defaultValue: TransactionStatus.PENDING,
    },
    channel: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    gatewayResponse: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paystackData: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "Transaction",
    tableName: "transactions",
    timestamps: true,
  }
);

export { Transaction, TransactionAttributes, TransactionCreationAttributes };
