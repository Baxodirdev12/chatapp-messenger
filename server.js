import express from 'express';
import fileUpload from 'express-fileupload';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import {Server} from 'socket.io';

dotenv.config()

import http from 'http'
import path from 'path';


// routes
import authRouter from './src/router/authRouter.js'
import userRouter from './src/router/userRouter.js'
import chatRouter from './src/router/chatRouter.js'
import messageRouter from './src/router/messageRouter.js'

const app = express();
const PORT = process.env.PORT || 4001;

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        // origin: "suhbatxona.netlify.app"
        origin: "*",
        // method: ['GET', 'POST']
    }
})

// to save files for public
app.use(express.static(path.join('src', 'public')));

// middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(fileUpload());
app.use(cors());

// routes usage
app.use('/api', authRouter)
app.use('/api', userRouter)
app.use('/api', chatRouter)
app.use('/api', messageRouter)


// socket codes
let activeUsers = []

io.on('connection', (socket) => {
    // console.log('chatga kimdir kirdi...');
    socket.on('new-user-add', (userId) => {
        if(!activeUsers.some(user => user.Id === userId)) {
            activeUsers.push({userId, socketId: socket.id})
        }

        io.emit('get-users', activeUsers)
    })

    socket.on('disconnect', () => {
        activeUsers = activeUsers.filter(user => user.socketId !== socket.id)
        io.emit('get-users', activeUsers)
    })
    
    socket.on("send-message", (data) => {
        const {receivedId} = data
        const user = activeUsers.find(user => user.userId === receivedId)

        if(user) {
            io.to(user.socketId).emit('answer-message', data)
        }
    })
})


const MONGO_URL = process.env.MONGO_URL;

mongoose.connect(MONGO_URL).then(() => {
    httpServer.listen(PORT, () => console.log(`Server running on port: ${PORT}`))
}).catch(error => {
    console.log(error);
})

