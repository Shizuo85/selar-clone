import { beforeAll, afterAll } from "@jest/globals";

beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-jwt-secret";

  console.log("Test environment initialized");
});

afterAll(async () => {
  console.log("Test environment cleaned up");
});
