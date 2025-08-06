import mongoose from "mongoose"
import asyncHandler from '../utils/asyncHanler.js'
import { Playlist } from "../models/playlist.model.js"
import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"



const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body

    if (!name || !description) {
        throw new ApiError(500,"Name or Dscription is required")
    }

    let playlist=''
    try {
        playlist= await Playlist.create(
            {
                name:name,
                owner:new mongoose.Types.ObjectId(req.user._id),
                videos: [],
                description:description

            }
        ) 
        
        
    } catch (error) {
         throw new ApiError(500,error?.message || "Somethong went while creating playlist")
    }

    if (!playlist) {
        throw new ApiError(400,"failed to creaed playlist")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,playlist,"successfully created playlist"))
})


const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    
    if (!userId)
    {
         throw new ApiError(500,"UserId is required")
    }
    let UserPlaylists=''

    try {
        UserPlaylists= await Playlist.aggregate([
            {
                $match:{
                    owner : new mongoose.Types.ObjectId(userId) 
                }
            }
        ])
    } catch (error) {
        
    }   

    if (!UserPlaylists.length) {
        throw new ApiError(400,"No playlist found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,UserPlaylists,"Successfuly get all playlists of the user"))
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    //TODO: get playlist by id
    if (!playlistId)
    {
         throw new ApiError(500,"PlaylistID is required")
    }
    let PlaylistById=''

    try {
        PlaylistById= await Playlist.findById(playlistId)
    } catch (error) {
        throw new ApiError(500,error?.message || "Somethong went while getting playlist")
    }

    if (!PlaylistById) {
        throw new ApiError(400,"no playlist found")
    }

    return res
        .status(200)
         .json(new ApiResponse(200,PlaylistById,"Successfuly get all PlaylistById"))

})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params

    if (!playlistId || !videoId) {
        throw new ApiError(500,"PlaylistID and videoId is required")
    }

    let AddedVideo= ""


    try {

        AddedVideo= await Playlist.findByIdAndUpdate(
            playlistId,
            {
                $addToSet:{
                    videos:new mongoose.Types.ObjectId(videoId)
                }
            },
            {new:true}
        )
        
    } catch (error) {
         throw new ApiError(500,error?.message || "Somethong went while adding to playlist")
    }


    if (!AddedVideo) {
        throw new ApiError(500,"Somethong went while adding playlist")
    }



    return res.status(200)
        .json(new ApiResponse(200,AddedVideo,"addes successfully"))



})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    
    if (!playlistId || !videoId) {
        throw new ApiError(500,"PlaylistID and videoId is required")
    }

    let deletedVideo= ""


    try {

        deletedVideo= await Playlist.findByIdAndUpdate(
            playlistId,
            {
                $pull:{
                    videos:new mongoose.Types.ObjectId(videoId)
                }
            },
             { new: true }
        )
        
    } catch (error) {
        throw new ApiError(500,error?.message || "Somethong went while deleting to playlist")
    }


    if (!deletedVideo) {
        throw new ApiError(500,"Somethong went while deleting video from playlist")
    }

    return res.status(200)
        .json(new ApiResponse(200,deletedVideo,"deleted successfully"))
})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params

    if (!playlistId) {
        throw new ApiError(500,"PlaylistID and videoId is required")
    }

    let deletedPlaylist=''

    try {
        deletedPlaylist= await Playlist.findByIdAndDelete(playlistId)
    } catch (error) {
        throw new ApiError(500,"Somethong went while deleting playlist")
    }

     if (!deletedPlaylist) {
        throw new ApiError(500,"Somethong went while deleting video from playlist")
    }

    return res.status(200)
        .json(new ApiResponse(200,deletedPlaylist,"deleted successfully"))
    
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    

    if (!playlistId) {
        throw new ApiError(500,"PlaylistID  is required")
    }

    if (!name && !description) {
        throw new ApiError(500,"name or description is required")
    }

    let updatedPlaylist=''
    try {
        
        updatedPlaylist =await Playlist.findByIdAndUpdate(
            playlistId,
            {
                $set:{
                    ...(name && name),
                    ...(description && description)
                }
            },{new:true}
        )

    } catch (error) {
        throw new ApiError(500,error?.message || "Somethong went while updating to playlist")
    }

     if (!updatedPlaylist) {
        throw new ApiError(500,"Somethong went while deleting video from playlist")
    }

    return res.status(200)
        .json(new ApiResponse(200,updatedPlaylist,"updated successfully"))


})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}