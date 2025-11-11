export class ErrorHandler {
  static badRequest(message: string): Error {
    const error: any = new Error(message);
    error.status = 400;
    return error;
  }

  static notFound(message: string): Error {
    const error: any = new Error(message);
    error.status = 404;
    return error;
  }

  static unauthorized(message: string): Error {
    const error: any = new Error(message);
    error.status = 401;
    return error;
  }

  static forbidden(message: string): Error {
    const error: any = new Error(message);
    error.status = 403;
    return error;
  }

  static conflict(message: string): Error {
    const error: any = new Error(message);
    error.status = 409;
    return error;
  }

  static serverError(message: string = "Internal Server Error"): Error {
    const error: any = new Error(message);
    error.status = 500;
    return error;
  }

  static internalServerError(message: string = "Internal Server Error"): Error {
    const error: any = new Error(message);
    error.status = 500;
    return error;
  }
}
