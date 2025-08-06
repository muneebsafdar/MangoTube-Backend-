import app from "./app.js";
import { configDotenv } from "dotenv";
import DataBaseConnection from "./db/index.js";


configDotenv({
    path:".env"
})

const port = process.env.PORT || 7000

DataBaseConnection()
.then(()=>{
    app.listen(port,()=>{
    console.log(`server is listening on port ${port}`);
})
})
.catch(err=>{
    console.log('Connection erro ', err);
    
})

