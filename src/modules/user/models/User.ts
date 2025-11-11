import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../../../database/connection";

// User attributes interface
interface UserAttributes {
  id: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  isVerified: boolean;
  isGuest: boolean;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
  verificationCode?: string;
  verificationExp?: Date;
  resetCode?: string;
  resetExp?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes
  extends Optional<
    UserAttributes,
    "id" | "isVerified" | "isGuest" | "role" | "createdAt" | "updatedAt"
  > {}

class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  public id!: string;
  public email!: string;
  public password!: string;
  public firstName?: string;
  public lastName?: string;
  public isVerified!: boolean;
  public isGuest!: boolean;
  public role!: "CUSTOMER" | "SELLER" | "ADMIN";
  public verificationCode?: string;
  public verificationExp?: Date;
  public resetCode?: string;
  public resetExp?: Date;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isGuest: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    role: {
      type: DataTypes.ENUM("CUSTOMER", "SELLER", "ADMIN"),
      defaultValue: "CUSTOMER",
    },
    verificationCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    verificationExp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    resetCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    resetExp: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "User",
    tableName: "users",
    timestamps: true,
  }
);

export { User, UserAttributes, UserCreationAttributes };
