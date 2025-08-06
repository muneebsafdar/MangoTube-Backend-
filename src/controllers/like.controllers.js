import { Like } from "../models/like.model";
import mongoose from "mongoose";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import asyncHandler from "../utils/asyncHanler";

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    const userId = req.user?._id

    if (!videoId) {
        throw new ApiError(400,"VideoId is required")
    }

    let toggledVideo=""

    try {
        toggledVideo= await Like.findOne(
            {
                video:videoId,
                likedBy:userId
            }
        )

        if (!toggledVideo) {
            toggledVideo=await Like.create(
                {
                    video:videoId,
                    likedBy:userId
                }
            )
        }else{
            toggledVideo=await Like.deleteOne(
                {
                    video:videoId,
                    likedBy:userId
                }
            )

            toggledVideo=null
        }
    } catch (error) {
        throw new ApiError(400,error?.message || "Something is wrong while toggling the liked videos")
    }
    

    if (!toggledVideo.length) {
        throw new ApiError(400,"Something is wrong while toggling the liked videos")
    }

   return res
    .status(200)
    .json(new ApiResponse(200,toggledVideo,toggledVideo ? "Video liked successfully": "Video unliked successfully"))
})

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const userId = req.user?._id;

  if (!commentId || !userId) {
    throw new ApiError(400, "CommentId and userId is required");
  }

  let toggledComment;

  try {
    const existingLike = await Like.findOne({
      comment: commentId,
      likedBy: userId,
    });

    if (!existingLike) {
      toggledComment = await Like.create({
        comment: commentId,
        likedBy: userId,
      });
    } else {
      const result = await Like.deleteOne({
        comment: commentId,
        likedBy: userId,
      });

      if (result.deletedCount === 0) {
        throw new ApiError(400, "Failed to unlike the comment");
      }

      toggledComment = null;
    }
  } catch (error) {
    throw new ApiError(
      400,
      error?.message || "Something went wrong while toggling the comment like"
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      toggledComment,
      toggledComment
        ? "Comment liked successfully"
        : "Comment unliked successfully"
    )
  );
});


const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const userId = req.user?._id;

  if (!tweetId) {
    throw new ApiError(400, "TweetId is required");
  }

  let toggledTweet;

  try {
    const existingLike = await Like.findOne({
      tweet: tweetId,
      likedBy: userId,
    });

    if (!existingLike) {
      toggledTweet = await Like.create({
        tweet: tweetId,
        likedBy: userId,
      });
    } else {
      const result = await Like.deleteOne({
        tweet: tweetId,
        likedBy: userId,
      });

      if (result.deletedCount === 0) {
        throw new ApiError(400, "Failed to unlike the tweet");
      }

      toggledTweet = null;
    }
  } catch (error) {
    throw new ApiError(
      400,
      error?.message || "Something went wrong while toggling the tweet like"
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      toggledTweet,
      toggledTweet
        ? "Tweet liked successfully"
        : "Tweet unliked successfully"
    )
  );
});


const getLikedVideos = asyncHandler(async (req, res) => {
    const userId=req.params

    if (!videoId) {
        throw new ApiError(400,"VideoId is required")
    }

    let likedVideos=""

    try {
        likedVideos=await Like.aggregate(
            [
                {
                    $match: {
                    likedBy: userId,
                    video: { $ne: null }
                    }
                },
                {
                    $lookup:{
                        from:"users",
                        localField:"likedBy",
                        foreignField:"_id",
                        as :"User"
                    }
                }
            ]
        )
        
    } catch (error) {
        throw new ApiError(400,error?.message || "Something is wrong while getting liked videos")
    }

    if (!likedVideos.length) {
        throw new ApiError(400,"Something is wrong while getting liked videos")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,likedVideos,"video get"))

})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}