import mongoose,{Schema} from "mongoose";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const UserSchema=new Schema(
    {
        userName:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
            index:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
        },
        fullName:{
            type:String,
            required:true,
            trim:true,
            index:true
        },
        avatar:{
            type:String, // image url
            required:true
        },
        coverImage:{
            type:String, // image url
        },
        watchHistory:[
            {
                type:Schema.Types.ObjectId,
                ref:"Video"
            }
        ],
        password:{
            type:String,
            required:[true,"Password is required defined in schema"]
        },
        refreshToken:{
            type:String
        }
    },
    {
        timestamps:true
    }
)



UserSchema.pre("save", async function (next) {
    
    if (!this.isModified("password")) return next()

    this.password = bcrypt.hash(this.password,12)
    next()
})

UserSchema.methods.isPasswordCorrect=async function (pass) {
    return bcrypt.compare(pass,this.password)
}


UserSchema.methods.generatingAccessToken= async function (){
// short time jwt token

    return jwt.sign({
        _id:this._id,
        userName:this.userName,
        email:this.email,
        fullName:this.fullName
    },
    process.env.ACCESS_TOKEN_SECRET,
    {expiresIn:process.env.ACCESS_TOKEN_EXPIRY}
)
}

UserSchema.methods.generatingRefreshToken= async function (){
// short time jwt token

    return jwt.sign({
        _id:this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {expiresIn:process.env.REFRESH_TOKEN_EXPIRY}
)
}



export const User=mongoose.model('User',UserSchema)
