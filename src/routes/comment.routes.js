import mongoose from "mongoose";
import { Router } from "express";
import { addComment, deleteComment, getVideoComments, updateComment } from "../controllers/comment.controller";


const router=Router()

router.route('/add-comment').post(addComment)
router.route('/delete-comment').patch(deleteComment)
router.route('/update-comment').patch(updateComment)
router.route('/videoComment/:videoId').get(getVideoComments)


export default router