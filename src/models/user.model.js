import {mongoose , Schema} from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";    
const userSchema = new Schema({
   
       avatar: {
  url: { type: String, default: "https://www.istockphoto.com/photos/blank-avatar" },
  localPath: { type: String, default: "https://www.istockphoto.com/photos/blank-avatar" },
}

    ,
    username:{
        type:String,
        required:true,
        trim:true

    },
    password:{
        type:String,
        required:[true , "Enter Password"]

    },
    email:{
        unique:true,
        type:String,
        required:true,
        lowercase:true

    },
    refreshToken:{

        type:String,
    },
    isEmailVerified:{
        type:Boolean,
        default:false
    },
    emailVerificationToken:{
        type:String,
    },
    emailVerificationExpiry:{
        type:Date,
    },
    forgotPasswordToken:{
        type:String,

    },
    forgotPasswordExpiry:{
        type:Date
    }

},{timestamps:true})
//Access Tokens
userSchema.methods.generateAccessToken = async function () {
    const token = jwt.sign(
        {
            _id:this.id,
            email:this.email,
            username:this.username,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )
    //  console.log("Generated access token:", token);
    return this.accessToken = token;
    
}
//Refresh Token
userSchema.methods.generateRefreshToken = function () {
    const token = jwt.sign(
        {
            _id: this.id,
            username: this.username,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY
        }
    );
    //  console.log("Generated refresh token:", token);

    this.refreshToken = token;   // <-- 🔥 THIS IS WHAT WAS MISSING  
    return token;
};


// Opaque token  , these tokens are much secure but are slower than the above ones which contains the data
userSchema.methods.generateTemporaryToken = function (size=32) {
     const unhashedToken = crypto.randomBytes(size).toString("hex");
     const hashedToken = crypto
     .createHash("sha256")
     .update(unhashedToken)
     .digest("hex")
      const tokenExpiry = Date.now() + (20*60*100)
      return {unhashedToken,hashedToken,tokenExpiry}
}


// Hooks
userSchema.pre("save",async function (next){
    if(!this.isModified("password")) return  ;
         this.password=await bcrypt.hash(this.password,10);
         return ;

    }
)

//Method
userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password,this.password);
}
export const User = mongoose.model("User",userSchema);