import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs'

import dotenv from 'dotenv';

dotenv.config()


cloudinary.config({ 
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
        api_key: process.env.CLOUDINARY_AP_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadToCloudinary= async (localFilePath) => {
    try {
        if (!localFilePath) return null
        const response= await cloudinary.uploader.upload(localFilePath,{
            resource_type:"auto"
        })

        // console.log("Trying to upload file:", localFilePath);
        // console.log("Files has been uploaded to cloudinary successfully" ,response.url);
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return response
    } catch (error) {
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return null
    }
}


const deleteFromCloudinary=async (public_id)=>{
    try {
        const result =cloudinary.uploader.destroy(public_id)
        console.log("deleteing from cloudinary successfully");
        
    } catch (error) {
        console.log("cloudinary deletig error",error);
        return null
    }
}



export  {uploadToCloudinary,deleteFromCloudinary}
