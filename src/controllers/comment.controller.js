import { Comment } from "../models/comments.model";
import ApiResponse from "../utils/ApiResponse";
import ApiError from "../utils/ApiError";
import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHanler";



const addComment = asyncHandler(async (req, res) => {
    const {content,video}=req.body

    if (!content || !video) {
        throw new  ApiError(500,"Comments or video is required")
    }

    let comment=''
    try {
        comment=  await Comment.create({
            content:content,
            video: new mongoose.Types.ObjectId(video),
            owner: new mongoose.Types.ObjectId(req.user?._id)
        }    )
    } catch (error) {
        throw new ApiError(400,error?.message || "something went wrong while creating comment",)
    }

    return res
        .status(200)
        .json(new ApiResponse(200,comment,"Comment created successfully"))


})

const updateComment = asyncHandler(async (req, res) => {
    const {commentId,content}=req.body

    if (!commentId) {
        throw new  ApiError(500,"CommentsId is required")
    }

    const UpdatedComment=''
       
    try {
         UpdatedComment= await Comment.findByIdAndUpdate(
            commentId,
            {
                $set:{
                    content:content
                }
            },{ new: true }
        )
        
    } catch (error) {
         throw new ApiError(400,error?.message || "something went wrong while updating comment",)
    }


      return res.status(200)
        .json(new ApiResponse(200,UpdatedComment,"Comment updated successfully")) 
})

const deleteComment = asyncHandler(async (req, res) => {
     const {commentId}=req.body

    if (!commentId) {
        throw new  ApiError(500,"CommentsId is required")
    }

    let deletedComment=''
    try {
        deletedComment = await Comment.findByIdAndDelete(
            commentId
        )
        
    } catch (error) {
        throw new ApiError(400,error?.message || "something went wrong while deleting comment",)
    }


     return res.status(200)
        .json(new ApiResponse(200,"Comment deleted successfully")) 
})

const getVideoComments = asyncHandler(async (req, res) => {
    //TODO: get all comments for a video
    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

    if (!videoId) {
        throw new ApiError(400,"Video Id is required")
    }


    const commets= await Comment.aggregate(
        [
            {
             $match:{
                video: new mongoose.Types.ObjectId(videoId)
             }   
            },
            {
                $skip: (Number(page) - 1) * Number(limit)
            },
            {
                $limit:Number(limit)
            },
            {
                $lookup:{
                    from:"user",
                    localField:"owner",
                    foreignField:"_id",
                    as:"owner",
                    pipeline:[
                        {
                            $project:{
                                fullName:1,
                                
                                avatar:1
                            }
                        }
                    ]
                }
            }
        ]
    )


    if (!commets.length) {
        throw new ApiError(400,"No comment found")
    }


    return res
        .status(200)
        .json(new ApiResponse(200,commets,"Commest fetched succefully"))






})


export {
    addComment,
    updateComment,
    deleteComment,
    getVideoComments
}