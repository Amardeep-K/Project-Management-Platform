import { body } from "express-validator";
 export const loginValidator = ()=>{
    return [
        body("email")
        .isEmail()
        .withMessage("Invalid email format")
        .notEmpty()
        .withMessage("Email is required"),
        body("username")
        .isString()
        .isLength({ min: 3 })
        .withMessage("Username must be 3+ characters"),
        body("password")
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 6 })
        .withMessage("Password must be 6+ characters")

    ]
 }