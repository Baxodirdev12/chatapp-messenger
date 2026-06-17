import express from 'express';

import messageCtrl from '../controller/messageCtrl.js';
import authMiddleware from '../middlewares/authMiddleware.js';


const router = express.Router()

router.post('/message', authMiddleware, messageCtrl.createMessage)
router.get('/message/:id', authMiddleware, messageCtrl.getMessages)
// router.get('/chat/', authMiddleware, chatCtrl.userChats)
// router.delete('/chat/:id', authMiddleware, chatCtrl.deleteChat)


export default router