import { body } from "express-validator";
 export const forgotPasswordValidator = ()=>{
    return [
        body("email")
        .isEmail()
        .withMessage("Invalid email format")
        .notEmpty()
        .withMessage("Email is required"),
    ]
}

export const resetPasswordValidator = ()=>{
    return [
        // body("currentPassword")
        // .notEmpty()
        // .withMessage("Current password is required"),
        body("newPassword")
        .isLength({ min: 6 })
        .withMessage("New password must be 6+ characters")
        .notEmpty()
        .withMessage("New password is required"),
    ]
 };

