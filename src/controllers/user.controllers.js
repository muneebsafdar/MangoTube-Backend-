import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHanler.js";
import {uploadToCloudinary,deleteFromCloudinary} from "../utils/cloudinary.js";
import jwt from 'jsonwebtoken'


const generateAccessAndRefreshToken= async (userId)=>{
    try {
        const user=await User.findById(userId)
        if (!user) {
            throw new ApiError(400,"User not found by this ID")
        }
        
        const refreshToken=user.generatingRefreshToken()
        const accessToken=user.generatingAccessToken()
    
        user.refreshToken=refreshToken
    
        await user.save({validateBeforeSave:false})
    
        return {accessToken,refreshToken}
    } catch (error) {
        throw new ApiError(500,"something went wrong while genreating access or refresh token")
    }
}


const loginUser=asyncHandler(async (req,res)=>{
    const {fullName,email,userName,password} =req.body

    if (!fullName || !email || !userName || password){
        throw new ApiError(400,"ALl fields are required")
    }

    const user = await User.findOne({
        $or:[{email},{userName}]
    })

    if (!user) throw new ApiError(400,"User Not found")

    const isPasswordValid=user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(400,"Wrong User Credentials")
    }
        
    const {accessToken,refreshToken}=await generateAccessAndRefreshToken(user._id)

    const loggedInUser= await user.findById(user._id).select("-password -refreshToken")

    if (!loginUser) {
        throw new ApiError(500,"User not Found")
    }

    const options={
        httpOnly:true,
        secure:process.env.NODE_ENV==="development"
    }

    return res
        .status(200)
        .cookie('accessToken' ,accessToken,options)
        .cookie('refreshToken' ,refreshToken,options)
        .json( new ApiResponse(
            200,
            {user:loggedInUser,accessToken,refreshToken},
            "User Logged Succcefuuly"
        ))
})

const regitserUser=asyncHandler(async (req,res)=>{

    if (!req.body) {
        throw new ApiError(400,"All fields are required")
    }

    const {fullName,email,userName,password} = req.body
    console.log(fullName,email,userName,password);
    

    if (
        [fullName,email,userName,password].some(field=> field?.trim()==="")
    ) {
        throw new ApiError(404,"All fields are required")
    }

    const regitseredUser = await User.findOne({
        $or:[{email},{userName}]
    })

    if (regitseredUser){
        throw new ApiError(404,"User with this Email or Username already exist")
    }

    console.log(req.files);
    
    const avatarLocalPath=req.files?.avatar?.[0]?.path
    const coverLocalPath=req.files?.coverImage?.[0]?.path


    if (!avatarLocalPath){
        throw new ApiError(404,"Avatar file is missing")
    }

    // const avatar=uploadToCloudinary(avatarLocalPath)
    // let coverImage=""
    // if (coverLocalPath) {
        
    //     coverImage=uploadToCloudinary(coverLocalPath)
    // }

    let avatar=''
    try {
        avatar= await uploadToCloudinary(avatarLocalPath)

        
    } catch (error) {
        console.log("error uploading the avatr ");
        throw new ApiError(500,"failed to upload the avatar")
        
        
    }
    
    let coverImage=''
    try {
        coverImage= await uploadToCloudinary(coverLocalPath)

    } catch (error) {
        console.log("error uploading the coverimage ");
        throw new ApiError(500,"failed to upload the coverimage")

        
    }

    try {
        const user=await User.create({
        fullName:fullName,
        avatar :avatar?.url || "",
        coverImage:coverImage?.url || "",
        email:email,
        password:password,
        userName:userName.toLowerCase()
        })

        console.log(user);
        

        const createdUser = await User.findById(user._id).select(
            "-password -refreshToken"
        ) 

        if (!createdUser){
            throw new ApiError(404,"Something went wrong while registring the user")
        }

        return res
        .json(new ApiResponse(200,createdUser,"User created succefully"))
    } catch (error) {
        
        if (avatar.public_id) {
           await deleteFromCloudinary(avatar.public_id)
        }
        if (coverImage.public_id) {
            await deleteFromCloudinary(coverImage.public_id)
        }

        console.log("Something went wrong while registring the user muneeb",error);
        throw new ApiError(500,"Something went wrong while registring the user muneeb")
        

    }
})


const AccessRefreshToken= asyncHandler (async (req,res)=>{
    const incommingRefreshToken=req.cookies.refreshToken || req.body.refreshToken

    if (!incommingRefreshToken) {
        throw new ApiError(400,"Refresh token comming error")
    }


    try {
        const decodedToken =jwt.verify(        
            incommingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
        const user=await User.findById(decodedToken?._id)

        if (!user) {
            throw new ApiError(500,"Invalid Refresj TOken")
        }

        if (incommingRefreshToken !== user?.refreshToken){
            throw new ApiError(500,"Token is expired")
        } 

        const options={
        httpOnly:true,
        secure:process.env.NODE_ENV==="development"
        }

        const {accessToken,refreshToken:newRefreshToken}=await generateAccessAndRefreshToken(user._id)

        return res
            .status(200)
            .cookie('accessToken' ,accessToken,options)
            .cookie('refreshToken' ,newRefreshToken,options)
            .json( new ApiResponse(
                200,
                {accessToken,refreshToken:newRefreshToken},
                "User Logged Succcefuuly"
            ))


    } catch (error) {
        throw new ApiError(500,"error during generating new access tokens")
    }
})


const logoutuser= asyncHandler(async (req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                refreshToken:undefined
            }
        },{new:true}
    )

    const options={
        httpOnly:true,
        secure:process.env.NODE_ENV==="development"
    }

    return res
    .status(200)
    .clearCookie('accessToken',options)
    .clearCookie('refreshToken',options)
    .json(new ApiResponse(200,{},"User loged Out successfully"))
})


const updatePassword = asyncHandler(async (req,res)=>{

    const {oldPassword,newPassord}=req.body
    const user=User.findById(req.user?._id)

    const isPasswordValid=await user.isPasswordCorrect(oldPassword)

    if (!isPasswordValid) {
        throw new ApiError(500,"Wrong Old password")
    }

    user.password=newPassord

    await user.save({validateBeforeSave:false})

    return res
        .status(200)
        .json(new ApiResponse(200,"Updated password Successfully"))
})
const getCurrentUser = asyncHandler(async(req,res)=>{
    return res
        .status(200)
        .json(new ApiResponse(200,req.user,"Current User found"))
})
const updateAccountDetails = asyncHandler(async(req,res)=>{
    const {fullName,email} =req.body

    if(!fullName || !email){
        throw new ApiError(500,"fullName and email is required")
    }

    await User.findByIdAndUpdate(
        req.user._id,
        {$set:{
            fullName,
            email
        }},{new:true}
    )
    
    .select("-password -refreshToken")
})
const updateUserAvatar = asyncHandler(async(req,res)=>{

    const avatarLocalPath = req.file?.path

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is missing")
    }

    //TODO: delete old image - assignment

    const avatar = await uploadToCloudinary(avatarLocalPath)

    if (!avatar.url) {
        throw new ApiError(400, "Error while uploading on avatar")
        
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar: avatar.url
            }
        },
        {new: true}
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200, user, "Avatar image updated successfully")
    )

})
const updateCoverImage = asyncHandler(async (req,res)=>{
    const coverImageLocalPath = req.file?.path

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Cover image file is missing")
    }

    //TODO: delete old image - assignment


    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!coverImage.url) {
        throw new ApiError(400, "Error while uploading on avatar")
        
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                coverImage: coverImage.url
            }
        },
        {new: true}
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200, user, "Cover image updated successfully")
    )
})


const getUserProfile=asyncHandler(async(req,res)=>{
    const {userName}= req.params

    if (!userName?.trim()) {
        throw new ApiError()
    }

    const channel=await User.aggregate(
        [
            {
                $match:{
                    userName:userName?.toLowerCase()
                }
            },
            {
                $lookup:{
                    from:"subscription",
                    localField:"_id",
                    foreignField:"channel",
                    as: "subscribers"
                }
            },
            {
                $lookup:{
                    from:"subscription",
                    localField:"_id",
                    foreignField:"subscriber",
                    as: "subscriberedTo"
                }
            },
            {
                $addFields:{
                    subscriberCount:{
                        $size:"$subscribers"
                    },
                    subscribedToCount:{
                        $size:"$subscriberedTo"
                    },
                    isSubscribed:{
                        $cond:{
                            if:{$in:[req.user?._id ,"$subscribers.subscriber"]},
                            then:true,
                            else:false
                        }
                    }
                }
            },
            {
                $project:{
                    fullName:1,
                    userName:1,
                    avatar:1,
                    subscriberCount:1,
                    subscribedToCount:1,
                    isSubscribed:1,
                    coverImage:1,
                    email:1
                }
            }
        ]
    )

    if (!channel?.length) {
        throw new ApiError(500,"Channel not foung")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,channel[0],"Channel found"))
})

const getWatchHistory=asyncHandler(async(req,res)=>{
    const watchHistory=await User.aggregate([
        {
            $match:{
                _id:new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup:{
                from:"videos",
                localField:"_id",
                foreignField:"watchHistory",
                as:"watchHistory",

                pipeline:[
                    {
                        $lookup:{
                            from:"users",
                            localField:"owner",
                            foreignField:"_id",
                            as: "owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullName:1,
                                        userName:1,
                                        avatar:1
                                    }
                                }
                            ]
                        }
                    }
                ]
            }
        }
    ])

    if (!watchHistory?.length) {
        throw new ApiError(400,"NOt found any history")

    }

    return res 
        .status(200)
        .json(new ApiResponse (200,watchHistory,"watch history found"))

})



export {
    regitserUser,
    loginUser,
    AccessRefreshToken,
    logoutuser,
    updatePassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateCoverImage,
    getWatchHistory,
    getUserProfile
}