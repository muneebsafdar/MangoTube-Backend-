import mongoose from "mongoose";
import { DataBaseName } from "../constants.js";


const DataBaseConnection = async ()=>{
    try {
        const connectionString =await mongoose.connect(`${process.env.MONGODB_URL}/${DataBaseName}`)
        console.log(connectionString.connection.host);
        
    } catch (error) {
        console.log("DataBase Connection Error",error);
        process.exit(1)
        
    }
}


export default DataBaseConnection