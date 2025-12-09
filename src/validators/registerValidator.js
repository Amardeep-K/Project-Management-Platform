import { body } from "express-validator";

export const registerValidator = ()=>{
    return [
  body("username")
    .isString()
    .isLength({ min: 3 })
    .withMessage("Username must be 3+ characters")
    .trim()
    .notEmpty()
    .withMessage("Username is required"),

  body("email")
    .isEmail()
    .withMessage("Invalid email format")
    .notEmpty()
    .withMessage("Email is required"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be 6+ characters")
    .notEmpty()
    .withMessage("Password is required"),
 ] 
};

