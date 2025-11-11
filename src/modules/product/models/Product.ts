import { DataTypes, Model, Optional } from "sequelize";
import { sequelize } from "../../../database/connection";

// Product attributes interface
interface ProductAttributes {
  id: string;
  title: string;
  slug: string;
  productKey: string;
  description?: string;
  price: number;
  categoryId?: string;
  sellerId: string;
  status: "DRAFT" | "PUBLISHED";
  productType?:
    | "ebook"
    | "course"
    | "template"
    | "software"
    | "music"
    | "video-content"
    | "graphics"
    | "other";
  coverImage?: string;
  productFiles?: string;
  fileType?: string;
  fileSize?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ProductCreationAttributes
  extends Optional<
    ProductAttributes,
    "id" | "slug" | "productKey" | "status" | "createdAt" | "updatedAt"
  > {}

class Product
  extends Model<ProductAttributes, ProductCreationAttributes>
  implements ProductAttributes
{
  public id!: string;
  public title!: string;
  public slug!: string;
  public productKey!: string;
  public description?: string;
  public price!: number;
  public categoryId?: string;
  public sellerId!: string;
  public status!: "DRAFT" | "PUBLISHED";
  public productType?:
    | "ebook"
    | "course"
    | "template"
    | "software"
    | "music"
    | "video-content"
    | "graphics"
    | "other";
  public coverImage?: string;
  public productFiles?: string;
  public fileType?: string;
  public fileSize?: number;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Product.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    productKey: {
      type: DataTypes.STRING(7),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "categories",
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
    status: {
      type: DataTypes.ENUM("DRAFT", "PUBLISHED"),
      allowNull: false,
      defaultValue: "DRAFT",
    },
    productType: {
      type: DataTypes.ENUM(
        "ebook",
        "course",
        "template",
        "software",
        "music",
        "video-content",
        "graphics",
        "other"
      ),
      allowNull: true,
    },
    coverImage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    productFiles: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    fileType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "Product",
    tableName: "products",
    timestamps: true,
  }
);

export { Product, ProductAttributes, ProductCreationAttributes };
