import { Router } from "express";
import { getCurrentUser, getUserProfile, loginUser, logoutuser, regitserUser, updateAccountDetails, updateCoverImage, updateUserAvatar } from "../controllers/user.controllers.js";
import { upload } from "../middlewares/multer.middleware.js";
import { jwtVerify } from "../middlewares/auth.middlewares.js";



const router=Router()

router.route("/register").post(
    upload.fields([
        {
            name:"avatar",
            maxCount:1
        },
        {
            name:"coverImage",
            maxCount:1
        }
    ]),
    regitserUser)


router.route("/logout").post(jwtVerify,logoutuser)

router.route("/change-password").post(jwtVerify,updatePassword)
router.route("/login").post(jwtVerify,loginUser)
router.route("/get-current-user").get(jwtVerify,getCurrentUser)
router.route("/update").patch(jwtVerify,updateAccountDetails)
router.route("/update-avatar").patch(jwtVerify,upload.single("avatar"),updateUserAvatar)
router.route("/update-cover").patch(jwtVerify,upload.single("cover"),updateCoverImage )
router.route("/getUserChannelProfile").get(jwtVerify,getUserProfile)




export default router