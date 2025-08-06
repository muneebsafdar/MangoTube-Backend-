import { Tweet } from "../models/tweets.model"
import mongoose from "mongoose"
import ApiError from "../utils/ApiError"
import ApiResponse from "../utils/ApiResponse"


const createTweet = asyncHandler(async (req, res) => {
    const {content}=req.body
    const userId=req.user?._id


    if (!content || !userId) {
        throw new ApiError(400,"Content or userId required")
    }

    let tweet=""
    try {
        tweet=await Tweet.create(
        { 
            content:content,
            owner:new mongoose.Types.ObjectId(userId)
        })
    } catch (error) {
        throw new ApiError(400,error?.message || "something went wrong while creating tweet")
    }

    if (!tweet) {
        throw new ApiError(400,"something went wrong while creating tweet")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,tweet,"successfully created"))

})

const getUserTweets = asyncHandler(async (req, res) => {
    const {userId}=req.params

    if (!userId) {
        throw new ApiError(400,"userId is required")
    }
    
    let tweets=""
    try {
        
        tweets=await Tweet.aggregate([
            {
                $match:{
                    owner:new mongoose.Types.ObjectId(userId)
                }
            }
        ])
    } catch (error) {
        throw new ApiError(400,error?.message || "something went wrong while getting tweets")
    }


    if (!tweets.length) {
        throw new ApiError(400,"NO tweets found")
    }


    return res
   .status(200)
   .json(new ApiResponse(200,tweets,"successfully fetched"))
})


const updateTweet = asyncHandler(async (req, res) => {
    const {tweetId}=req.params
    const {content}=req.body

    if (!tweetId) {
        throw new ApiError(400,"tweetId is required")
    }

    let updatedTweet=''
    try {
        updatedTweet=await Tweet.findByIdAndUpdate(
            tweetId,
            {
                $set:{
                    content:content
                }
            },{new:true}
       )
        
    } catch (error) {
        throw new ApiError(400,error?.message || "something went wrong while updating tweet")
   }    

   if (!updatedTweet) {
    throw new ApiError(400, "something went wrong while updating tweet")
   }


   return res
   .status(200)
   .json(new ApiResponse(200,updatedTweet,"successfully updated"))
})

const deleteTweet = asyncHandler(async (req, res) => {
    const {tweetId}=req.params

    if (!tweetId) {
        throw new ApiError(400,"tweetId is required")
    }

    let deletedTweet=''
    try {
        deletedTweet=await Tweet.findByIdAndDelete(tweetId,)
        
    } catch (error) {
        throw new ApiError(400,error?.message || "something went wrong while deleting tweet")
   }    

   if (!deletedTweet) {
    throw new ApiError(400,error?.message || "something went wrong while deleting tweet")
   }


   return res.status(200).json(new ApiResponse(200,deletedTweet,"successfully updated"))
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}