import { login, register,logout,refreshAccessToken,verifyEmail,forgotPasswordRequest,resendVerificationEmail,changePassword, resetPassword,getcurerrentuser } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validator.middleware.js";
import { registerValidator } from "../validators/registerValidator.js";
import {resetPasswordValidator,forgotPasswordValidator} from "../validators/forgotpasswordValidator.js";
   
import { auth } from "../middlewares/auth.middleware.js";
import { loginValidator } from "../validators/loginValidator.js";
import { Router } from "express";
const authRouter = Router();
//unsecured Routes
authRouter.route("/register")
            .post( registerValidator(), validate, register);
authRouter.route("/login")
            .post(loginValidator(), validate, login);
authRouter.route("/verify-email/:token")
            .get(verifyEmail);
authRouter.route("/refresh-access-token")
            .get(refreshAccessToken);
authRouter.route("/resendVerificationEmail")
            .post(resendVerificationEmail);
authRouter.route("/reset-password/:token")
            .post(resetPasswordValidator(),validate,resetPassword)
authRouter.route("/forgot-password")
            .post(forgotPasswordValidator(),validate,forgotPasswordRequest);


// Secured Routes
authRouter.route("/get-current-user")
            .get(auth, getcurerrentuser);
authRouter.route("/change-password")
            .post(auth,resetPasswordValidator(),validate, changePassword);
authRouter.route("/logout")
            .post(auth,logout);
export default authRouter;