// Define associations
export async function initializeAssociations() {
  const { User } = await import("../modules/user/models/User");
  const { Product } = await import("../modules/product/models/Product");
  const { Category } = await import("../modules/product/models/Category");
  const { Order } = await import("../modules/order/models/Order");
  const { Transaction } = await import("../modules/payment/models/Transaction");

  // User-Product relationship
  User.hasMany(Product, {
    foreignKey: "sellerId",
    as: "products",
  });

  Product.belongsTo(User, {
    foreignKey: "sellerId",
    as: "seller",
  });

  // Category-Product relationship
  Category.hasMany(Product, {
    foreignKey: "categoryId",
    as: "products",
  });

  Product.belongsTo(Category, {
    foreignKey: "categoryId",
    as: "category",
  });

  // Order-Product relationship
  Order.belongsTo(Product, {
    foreignKey: "productId",
    as: "product",
  });

  Product.hasMany(Order, {
    foreignKey: "productId",
    as: "orders",
  });

  // Order-User relationship (Customer)
  Order.belongsTo(User, {
    foreignKey: "customerId",
    as: "customer",
  });

  User.hasMany(Order, {
    foreignKey: "customerId",
    as: "purchases",
  });

  // Order-User relationship (Seller)
  Order.belongsTo(User, {
    foreignKey: "sellerId",
    as: "seller",
  });

  User.hasMany(Order, {
    foreignKey: "sellerId",
    as: "sales",
  });

  // Order-Transaction relationship
  Order.hasMany(Transaction, {
    foreignKey: "orderId",
    as: "transactions",
  });

  Transaction.belongsTo(Order, {
    foreignKey: "orderId",
    as: "order",
  });
}
