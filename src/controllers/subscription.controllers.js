import mongoose from "mongoose"
import { Subscription } from "../models/subscription.model.js"
import asyncHandler from '../utils/asyncHanler.js'
import ApiError from '../utils/ApiError.js'
import ApiResponse from '../utils/ApiError.js'


const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.body;
    const subscriberId = req.user?._id;

    if (!channelId) {
        throw new ApiError(400, "Channel ID is required");
    }

    try {
        // Check if the subscription already exists
        const existingSub = await Subscription.findOne({
            channel: channelId,
            subscriber: subscriberId
        });

        if (existingSub) {
            // Unsubscribe (delete)
            await Subscription.findByIdAndDelete(existingSub._id);
            return res.status(200).json(new ApiResponse(200, null, "Unsubscribed successfully"));
        } else {
            // Subscribe (create)
            const newSubscription = await Subscription.create({
                channel: channelId,
                subscriber: subscriberId
            });

            return res.status(200).json(new ApiResponse(200, newSubscription, "Subscribed successfully"));
        }
    } catch (error) {
        throw new ApiError(500, error?.message || "Something went wrong while toggling subscription");
    }
});


// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const {channelId} = req.params

    if (!channelId) {
        throw new ApiError(400,"channelId is required")
    }

    let Subscribers=''
    try {
        Subscribers = await Subscription.aggregate(
            [
                {
                    $match:{
                        channel:new mongoose.Types.ObjectId(channelId)
                    }
                },
                {
                    $lookup:{
                        from:"users",
                        localField:"subscriber",
                        foreignField:"_id",
                        as:"SubscriberInfo"
                    }
                },
                        
                {
                    $project:{
                        subscriber:1,
                        subscriberInfo: { $arrayElemAt: ["$subscriberInfo", 0] }
                    }
                }
            ]
        ) 
    } catch (error) {
        throw new ApiError(400,error?.message || "channelId is required")
    }

    if (!Subscribers.length) {
        throw new ApiResponse(200,[],"NO subcription found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,Subscribers,"Succesfully fetched "))
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params
    if (!subscriberId) {
        throw new ApiError(400,"channelId is required")
    }

    let SubscribedTo=''


    try {
        SubscribedTo = await Subscription.aggregate(
            [
                {
                    $match:{
                        subscriber:new mongoose.Types.ObjectId(subscriberId)
                    }
                },
                {
                    $lookup:{
                        from:"users",
                        localField:"channel",
                        foreignField:"_id",
                        as:"SubscribedToInfo"
                    }
                },
                        
                {
                    $project:{
                        channel:1,
                        SubscribedToInfo: { $arrayElemAt: ["$SubscribedToInfo", 0] }
                    }
                }
            ]
        ) 
    } catch (error) {
        throw new ApiError(400,error?.message || "channelId is required")
    }

    
    if (!SubscribedTo.length) {
        throw new ApiResponse(200,[],"NO subcription found")
    }

    return res
        .status(200)
        .json(new ApiResponse(200,SubscribedTo,"Succesfully fetched "))


})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}