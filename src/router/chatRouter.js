import express from 'express';

import chatCtrl from '../controller/chatCtrl.js';
import authMiddleware from '../middlewares/authMiddleware.js';


const router = express.Router()

router.get('/chat/:firstId/:secondId', authMiddleware, chatCtrl.createChat)
router.get('/chat/', authMiddleware, chatCtrl.userChats)
router.delete('/chat/:id', authMiddleware, chatCtrl.deleteChat)


export default router