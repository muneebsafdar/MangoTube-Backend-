import mongoose from "mongoose";        
import { Router } from "express";
import { addVideoToPlaylist, createPlaylist, deletePlaylist, getPlaylistById, getUserPlaylists, removeVideoFromPlaylist, updatePlaylist } from "../controllers/playlist.controllers";


const router=Router()

router.route("/add-video-to-playlist/playlist/:playlistId/video/:videoId").patch(addVideoToPlaylist)
router.route("/create-playlist").post(createPlaylist)
router.route("/get-user-playlist/:userId").get(getUserPlaylists)
router.route("/get-playlist-byId/:playlistId").get(getPlaylistById)
router.route("/remove-video-from-playlist/playlist/:playlistId/video/:videoId").patch(removeVideoFromPlaylist)
router.route("/delete-playlist/playlist/:playlistId").delete(deletePlaylist)
router.route("/update-playlist/playlist/:playlistId").patch(updatePlaylist)


export default router