import { Router } from "express";
import { createTweet, deleteTweet, getUserTweets, updateTweet } from "../controllers/tweets.controllers";

const router =Router()

router.route("/create").post(createTweet)
router.route("/update/:tweetId").patch(updateTweet)
router.route("/delete/:tweetId").delete(deleteTweet)
router.route("/tweets/:userId").get(getUserTweets)

export default router