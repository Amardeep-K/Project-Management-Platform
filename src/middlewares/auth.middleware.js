import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { CustomError } from "../utils/apiErrorResponse.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { wrapAsync } from "../utils/wrapAsync.js";
import { User } from "../models/user.model.js";

dotenv.config();
export const auth = wrapAsync(async (req, res, next) => {
 const token = req.cookies?.accessToken 
 console.log("Access token from cookies:", token);
    if (!token) {
        throw new CustomError(`Unauthorized: No token provided ${token}`, 401);
    }
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decoded._id);
        // console.log("Decoded token:", decoded,user);
        if (!user) {
            throw new CustomError("Unauthorized: User not found", 401);
        }
        req.user = user;
        next();
    } catch (error) {
        throw new CustomError("Unauthorized: Invalid token", 401);
    }
});