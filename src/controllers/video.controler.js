import { Video } from "../models/video.model"
import ApiError from "../utils/ApiError"
import ApiResponse from "../utils/ApiResponse"
import { deleteFromCloudinary, uploadToCloudinary } from "../utils/cloudinary";




const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    query,
    sortBy = "createdAt",
    sortType = "desc",
    userId,
  } = req.query;

  if (!userId) {
    throw new ApiError(400, "User ID is required");
  }

  let userVideos;

  try {
    userVideos = await Video.aggregate([
      // 1. Match videos uploaded by the user
      {
        $match: {
          ownerId: userId,
          ...(query && {
            $or: [
              { title: { $regex: query, $options: "i" } },
              { description: { $regex: query, $options: "i" } },
            ],
          }),
        },
      },

      // 2. Sort dynamically
      {
        $sort: {
          [sortBy]: sortType === "asc" ? 1 : -1,
        },
      },

      // 3. Pagination - skip and limit
      {
        $skip: (Number(page) - 1) * Number(limit),
      },
      {
        $limit: Number(limit),
      },
      {
        $project: {
            thumbnail: 1,
            title: 1,
            description: 1,
            createdAt: 1,
            views: 1,
        }
      }
    ]);
  } catch (error) {
    throw new ApiError(500, error?.message || "Failed to fetch videos");
  }

  if (!userVideos.length) {
    throw new ApiError(404, "No videos found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, userVideos, "Successfully fetched videos"));
});

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    const userId=req.user?._id
    
    if (!title || !description) {
        throw new ApiError(400,"title and description is required")
    }

    const videolocalPath=req.files?.video?.[0]?.path
    const thumbNailLocalPath=req.files?.thumbnail?.[0]?.path

    if (!videolocalPath || !thumbNailLocalPath) {
        throw new ApiError(400,"Video and thmbnail is required")
    }

    let videoresponse;
    let thumbresponse;
    try {
        videoresponse= await uploadToCloudinary(videolocalPath)
        thumbresponse= await uploadToCloudinary(thumbNailLocalPath)

    } catch (error) {
        throw new ApiError(400,error?.message || "video could not be uplaod successfully")
    }

    if (!videoresponse?.url || !thumbresponse?.url) {
        throw new ApiError(400,"video could not be uplaod successfully")
    }

    let uploadedVideo;
    try {
        
        uploadedVideo= await Video.create(
            {
                videoFile:videoresponse?.url,
                thumbnail:thumbresponse?.url,
                title:title,
                views:0,
                description:description,
                duration:videoresponse?.duration,
                isPublished:true,
                ownerId:userId
            }
        )

    } catch (error) {

        await deleteFromCloudinary(videoresponse.public_id) 
        await deleteFromCloudinary(thumbresponse.public_id) 
        throw new ApiError(400,"video could not be uplaod successfully")
    }

    if (!uploadedVideo) {
        throw new ApiError(400,"could not uplaod successfull")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,uploadedVideo,"successfully uploaded the video"))


})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    
    if (!videoId) {
        throw new ApiError(400,"Video Id ids required")
    }

    let fetxhedVideo;

    try {
        fetxhedVideo=await Video.findById(videoId)
    } catch (error) {
        throw new ApiError(400,error?.message || "failed to get the video")
    }


    if (!fetxhedVideo) {
       throw new ApiError(400,"failed to get the video")
    }

    return res.status(200)
        .json(new ApiResponse(200,fetxhedVideo,"fetched successfully"))
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const {title,description}=req.body
    
    if (!videoId || !title || !description) {
        throw new ApiError(400,"Video Id ids required")
    }

    let updatedVideo;

    try {
        updatedVideo=await Video.findByIdAndUpdate(
            videoId,
            {
                $set:{
                    title:title,
                    description:description
                }
            },{new:true}
        )
    } catch (error) {
        throw new ApiError(400,error?.message || "failed to update the video")
    }


    if (!updatedVideo) {
       throw new ApiError(400,"failed to update the video")
    }

    return res.status(200)
        .json(new ApiResponse(200,updatedVideo,"updated successfully"))
})

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId) {
    throw new ApiError(400, "Video ID is required");
  }

  let deletedVideo;

  try {
    deletedVideo = await Video.findByIdAndDelete(videoId);
  } catch (error) {
    throw new ApiError(400, error?.message || "Failed to delete the video");
  }

  if (!deletedVideo) {
    throw new ApiError(404, "Video not found or already deleted");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, deletedVideo, "Video deleted successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!videoId) {
        throw new ApiError(400, "Video ID is required");
    }

  let toggledVideo;


  try {
    const videoToUpadate= await Video.findById(videoId)

    if (!videoToUpadate) {
        throw new ApiError(404, "Video not found or  deleted");
    }

    toggledVideo=await Video.updateOne(
        { _id: videoId },
        {
            $set:{
                isPublished : !videoToUpadate.isPublished
            }
        }
    )

  } catch (error) {
    throw new ApiError(400, error?.message || "Failed to toggle status the video");
  }

  if (!toggledVideo) {
    throw new ApiError(404, "Video not found or already deleted");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, toggledVideo, "Video toggled successfully"));

})



export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}