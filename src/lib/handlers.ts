import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import Joi from "joi";

class Handlers {
  errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    console.log(err);

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FIELD_COUNT") {
        return res.status(400).json({
          message: "File size is too large, limit 15MB",
        });
      } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
          message: "Invalid upload detected",
        });
      }
    } else if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        message: "Token expired",
      });
    } else if (err.name === "CastError" && err.kind === "ObjectId") {
      return res.status(400).json({
        message: "Invalid ID",
      });
    } else if (err.name === "SequelizeValidationError") {
      const messages = err.errors?.map((error: any) => error.message) || [
        "Validation error",
      ];
      return res.status(400).json({
        message: messages.join(", "),
      });
    } else if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({
        message: "Duplicate entry detected",
      });
    } else if (err.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({
        message: "Invalid reference to related data",
      });
    } else if (err.name === "SequelizeDatabaseError") {
      return res.status(500).json({
        message: "Database error occurred",
      });
    } else if (
      err instanceof SyntaxError &&
      ("body" in err || "query" in err)
    ) {
      return res.status(400).json({
        message: "Bad request - Invalid input parameter(s)",
      });
    } else if (err instanceof TypeError) {
      return res.status(400).json({
        message: "Bad request - Invalid parameter",
      });
    } else if (
      err.name === "ValidationError" ||
      err.isJoi ||
      Joi.isError(err)
    ) {
      // Handle Joi validation errors - clean up escaped quotes
      const message =
        err.message || err.details?.[0]?.message || "Validation error";
      const cleanMessage = message.replace(/"/g, "");
      return res.status(422).json({
        message: cleanMessage,
      });
    }

    return res.status(err.status || 500).json({
      message: err.message || err,
    });
  }

  Error404Handler(req: Request, res: Response, next: NextFunction) {
    return res.status(404).json({
      message: "Oops, no page found!",
    });
  }
}

export default new Handlers();
