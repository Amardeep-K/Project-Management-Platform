import { validationResult } from "express-validator";
import { CustomError } from "../utils/apiErrorResponse.js";

export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  } const extractedErrors = [];
  errors.array().map(err => extractedErrors.push({ [err.path]: err.msg }));

  console.log("Validation errors:", errors);

  throw new CustomError('Validation Error', 400, extractedErrors);
};
