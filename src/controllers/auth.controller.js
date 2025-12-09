import { ApiResponse } from "../utils/apiResponse.js";
import { CustomError } from "../utils/apiErrorResponse.js";
import { wrapAsync } from "../utils/wrapAsync.js";
import { User } from "../models/user.model.js";
import { sendMail } from "../utils/sendmail.js";
import { userVerifyMailContent,forgotPasswordMailContent } from "../utils/mailTemplate.js";
import crypto from "crypto";


 export const generateAccessandRefreshToken = async (userId) => {
    try{
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();
  
    await user.save({validateBeforeSave:false});
    
    return {accessToken,refreshToken};
    }catch(error){
        throw new CustomError("Error in generating tokens",500);
    
}
 }


export const register = wrapAsync(async (req, res, next) => {
  const { username, email, password } = req.body;
    const existingUser = await User.findOne({ $or:[{email},{username}] }); 
    if (existingUser) {
        return next(new CustomError("User with this email already exists", 400));
    }
    const user = new User({ username, email, password ,isEmailVerified:false });
    await user.save();
  

 const {unhashedToken,hashedToken,tokenExpiry} = user.generateTemporaryToken();
    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save({validateBeforeSave:false});
    console.log("TOken",unhashedToken);
    

    await sendMail(
        user.email,
        "Verify your email",
        userVerifyMailContent(user.username,`${process.env.CLIENT_URL}/verify-email/${unhashedToken}`)
    );

    const createdUser = await User.findById(user._id).select("-password -emailVerificationToken -emailVerificationExpiry");

    if(!createdUser){
        throw new CustomError("User not found after registration",404)
    }

    return res.status(201).json(new ApiResponse(201,{user:createdUser},"User registered successfully") );


    }
);

export const login = wrapAsync(async (req, res, next) => {
    const { email, password } = req.body;
    if(!email || !password){
        return next(new CustomError("Please provide email and password",400));
    }
    const user = await User.findOne({ email });
    if (!user) {
        return next(new CustomError("Invalid email or password", 401));
    }     
    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        return next(new CustomError("Invalid email or password", 401));
    } 
    const {accessToken,refreshToken} = await generateAccessandRefreshToken(user._id);
    const loginUser = await User.findById(user._id).select("-password -emailVerificationToken -refreshToken -emailVerificationExpiry");
    const cookieOptions = {
        httpOnly: true,
        secure:true,};
         
        return res
        .status(200)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .cookie("accessToken", accessToken, cookieOptions)
        .json(new ApiResponse(200,{user:loginUser},"User logged in successfully"));




});

export const logout = wrapAsync(async (req, res, next) => {
    const userId = req.user._id;
    const user = await User.findByIdAndUpdate(
  userId,
  { $set: { refreshToken : "" } },
  { new: true }
);
    
 const cookieOptions = {
        httpOnly: true,
        secure:true,
 }
  return res
        .status(200)
        .clearCookie("refreshToken", cookieOptions)
        .clearCookie("accessToken", cookieOptions)
        .json(new ApiResponse(200, {}, "User logged out successfully"));
});


export const getcurerrentuser = wrapAsync(async (req, res, next) => {
    const userId = req.user._id;
    const user = await User.findById(userId).select("-password -emailVerificationToken -refreshToken -emailVerificationExpiry");
    console.log("Current user:", user);
    if (!user) {
        return next(new CustomError("User not found", 404));
    }
    return res.status(200).json(new ApiResponse(200, { user }, "Current user fetched successfully"));
});

export const verifyEmail = wrapAsync(async (req, res, next) => {
     const { token } = req.params;
     console.log("Verification token received:", token);

    if (!token) {
        return next(new CustomError("Token missing", 400));
    }

     const  hashedToken = crypto
         .createHash("sha256")
         .update(token)
         .digest("hex")
    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: { $gt: Date.now() },
    }); 
    if (!user) {
        return next(new CustomError("Invalid or expired token", 400));
    } 
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;
    await user.save({ validateBeforeSave: false }); 
    return res.status(200).json(new ApiResponse(200, {}, "Email verified successfully"));
}
);

export  const resendVerificationEmail = wrapAsync(async (req, res, next) => {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        return next(new CustomError("User with this email does not exist", 404));
    }
    if (user.isEmailVerified) {
        return next(new CustomError("Email is already verified", 400));
    }
    const {unhashedToken,hashedToken,tokenExpiry} = user.generateTemporaryToken();
    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    await user.save({validateBeforeSave:false});
    await sendMail(
        user.email,     
        "Verify your email",
        userVerifyMailContent(user.username,`${process.env.CLIENT_URL}/verify-email/${unhashedToken}`)
    );
    return res.status(200).json(new ApiResponse(200, {}, "Verification email resent successfully"));
}
);


export const refreshAccessToken = wrapAsync(async (req, res, next) => {
    const refreshToken = req.cookies?.refreshToken;
    console.log("Refresh token from cookies:", refreshToken);
    if (!refreshToken) {
        return next(new CustomError("No refresh token provided", 401));
    }
    const user = await User.findOne({ refreshToken });
    console.log("User found for refresh token:", user);
    if (!user) {
        return next(new CustomError("Invalid refresh token", 401));
    }
    const accessToken = await user.generateAccessToken();
    await user.save({validateBeforeSave:false});
    const cookieOptions = {
        httpOnly: true,
        secure:true,
    };
    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(new ApiResponse(200, { accessToken , refreshToken }, "Access token refreshed successfully"));
}
);


export const forgotPasswordRequest = wrapAsync(async (req, res, next) => {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
        return next(new CustomError("User with this email does not exist", 404));
    }
    const {unhashedToken,hashedToken,tokenExpiry} = user.generateTemporaryToken();
    user.forgotPasswordToken = hashedToken;
    user.forgotPasswordExpiry = tokenExpiry;
    await user.save({validateBeforeSave:false});
    await sendMail( 
        user.email,
        "Reset your password",
        forgotPasswordMailContent(user.username,`${process.env.CLIENT_URL}/reset-password/${unhashedToken}`)    
    );
    return res.status(200).json(new ApiResponse(200, {}, "Password reset email sent successfully"));
});




export const resetPassword = wrapAsync(async (req, res, next) => {
    const { token } = req.params;
    const { newPassword } = req.body;
    console.log("Reset token received:", token);
    let hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: { $gt: Date.now() },
    }); 
    if (!user) {
        return next(new CustomError("Invalid or expired token", 400));
    }
    user.password = newPassword;
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiry = undefined;
    await user.save({validateBeforeSave: false});
    return res.status(200).json(new ApiResponse(200, {}, "Password reset successfully"));
}
);


export const changePassword = wrapAsync(async (req, res, next) => {
    const userId = req.user._id;
    const {currentPassword,newPassword} = req.body;
    const user = await User.findById(userId);
    if (!user){
        return next(new CustomError("User not found",404));
    }
    
     const isPasswordValid = await user.isPasswordCorrect(currentPassword);
    if (!isPasswordValid) {
        return next(new CustomError("Current password is incorrect", 401));
    }
    user.password = newPassword;
    await user.save({validateBeforeSave: false});
    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"));
}
);