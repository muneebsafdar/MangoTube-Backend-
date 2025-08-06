import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHanler.js";


const HealthCheck=asyncHandler(async (req,res) => {
    return  res
    .status(200)
    .json(new ApiResponse(200,"OK","Health Check "))
    
})



export default HealthCheck