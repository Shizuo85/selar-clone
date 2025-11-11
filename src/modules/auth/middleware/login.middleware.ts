import { Request, Response, NextFunction } from "express";
import loginSchema from "../schemas/login.schema";

class LoginMiddleware {
  async emailLogin(req: Request, res: Response, next: NextFunction) {
    try {
      let x: string | string[] =
        req?.headers["x-forwarded-for"] || req?.ip?.split(":").pop() || "";
      const ip = typeof x == "string" ? x.split(",")[0] : "127.0.0.1";

      req.body = req.body || {};
      req.body.ip = ip;

      req.body = await loginSchema.emailLogin.validateAsync(req.body);

      return next();
    } catch (err: any) {
      err.status = 422;
      return next(err);
    }
  }
}

export default new LoginMiddleware();
