import express from 'express'
import cors from 'cors'
import CookieParser from 'cookieparser'
import userRoute from './routes/user.routes.js'
import { errorHandler } from './middlewares/error.middlewares.js'
import CommentRouter from './routes/comment.routes.js'
import playlistRoute from './routes/playlist.routes.js'
import HealthCheckRoute from './routes/healhCheck.routes.js'
import LikerRouter from './routes/like.routes.js'
import TweetRouter from './routes/tweets.routes.js'




const app=express()

app.use(
    cors({
        origin:process.env.CORS_ORIGIN,
        credentials:true
    })
)

//common middle wares
app.use(express.json({limit:'16kb'}))
app.use(express.urlencoded({limit:'16kb',extended:true}))
app.use(express.static('public'))
app.use(CookieParser())


// import routes
//

app.use('/api/v1/healthCheck' ,HealthCheckRoute)
app.use('/api/v1/users',userRoute)
app.use('/api/v1/comments',CommentRouter)
app.use('api/v1/playlist',playlistRoute)
app.use("api/v1/tweet",TweetRouter)
app.use("api/v1/likes",LikerRouter)




app.use(errorHandler)

export default app