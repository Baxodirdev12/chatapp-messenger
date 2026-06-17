import Chat from '../model/chatModel.js';
import Message from '../model/messageModel.js';

import fs from 'fs';
import path from 'path';

const chatCtrl = {
    // create a chat
    createChat: async (req, res) => {
        try {
            
            const {firstId, secondId} = req.params;
            const chat = await Chat.findOne({members: {$all: [firstId, secondId]}});
            if(chat) {
                return res.status(200).json({message: "Found Chat", chat})
            }

            const newChat = await Chat.create({members: [firstId, secondId]});
            return res.status(201).json({message: "Found Chat", chat: newChat})
        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },

    // chat list
    userChats: async (req, res) => {
        try {
            const {_id} = req.user
            const chats = await Chat.find({members: {$in: [_id]}});

            res.status(200).json({message: "User's chats!", chats})

        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },

    deleteChat: async (req, res) => {
        try {
            const {id} = req.params

            const chat = await Chat.findByIdAndDelete(id)
            if(!chat) {
                return res.status(404).json({message: "Chat not found!"})
            }
                        
            const messages = await Message.find({chatId: id})

            messages.length > 0 && messages.forEach(message => {
                if(message.file !== "") {
                    fs.unlink(path.join('src', 'public', message.file), err => {
                        if(err) {
                            console.log(err);                           
                            throw err
                        }
                    })
                }
            });

            await Message.deleteMany({chatId: id});

            res.status(200).json({message: "Chat deleted!", chat})
           
        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    }
}


export default chatCtrl;