import jwt from "jsonwebtoken"
import { User } from "../models/user.model"
import ApiError from "../utils/ApiError"
import asyncHandler from "../utils/asyncHanler"


export const jwtVerify=asyncHandler((req,res,next)=>{

    const token = req.cookies.accessToken || req.header("Authorization")?.replace("Bearer ","")

    if (!token){
        throw new ApiError(400,"Unauthorized")
    }

    try {
        const decodedToken=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        const user= User.findById(decodedToken?._id).select("-password -refreshToken")
        if (!user){
            throw new ApiError(500,"User not found")
        }

        req.user=user
    } catch (error) {
        throw new ApiError(500, error?.message || "INvalid Access Token")
    }

    
    next()
})