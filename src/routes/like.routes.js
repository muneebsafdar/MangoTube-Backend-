import { Router } from "express";
import { getLikedVideos, toggleCommentLike, toggleTweetLike, toggleVideoLike } from "../controllers/like.controllers";
import { jwtVerify } from "../middlewares/auth.middlewares";


const router=Router()


router.route("/get-Liked-Video/:userId").get(getLikedVideos)
router.route("/toggle-videoLike/:videoId").post(jwtVerify,toggleVideoLike)
router.route("/toggle-commentLike/:commentId").post(jwtVerify,toggleCommentLike)
router.route("/toggle-tweetLike/:tweetId").post(jwtVerify,toggleTweetLike)

export default router
