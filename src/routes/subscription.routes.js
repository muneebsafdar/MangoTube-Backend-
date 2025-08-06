import { Router } from "express";
import mongoose from "mongoose";
import { jwtVerify } from "../middlewares/auth.middlewares";
import { getSubscribedChannels, getUserChannelSubscribers, toggleSubscription } from "../controllers/subscription.controllers";

const router=Router()


router.route("/subscribe/:channelId").post(jwtVerify,toggleSubscription)
router.route("/get-subscrivers/:channelId").get(getUserChannelSubscribers)
router.route("/get-subscribedTo/:channelId").get(getSubscribedChannels)


export default router