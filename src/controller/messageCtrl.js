import Chat from '../model/chatModel.js';
import Message from '../model/messageModel.js';

import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';

const messageCtrl = {
    // create a message
    createMessage: async (req, res) => {
        try {                       
            const {chatId, senderId, text} = req.body;
            
            if(!chatId || !senderId || !text) {
                return res.status(403).json({message: "Please fill all fields"})
            }
            if(req.files) {
                const {image} = req.files
                const format = path.extname(image.name);

                if(format !== '.png' && format !== '.jpeg') {
                    return res.status(403).json({message: "File format is wrong!"})
                }
                

                const nameImg = nanoid() + format;

                image.mv(path.join('src', 'public', nameImg), err => {
                    if(err) throw err
                })

                req.body.file = nameImg
            }

            const message = await Message.create(req.body);
            return res.status(201).json({message: "Message is created!", message})
        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },

    // message list
    getMessages: async (req, res) => {
        try {
            const {id} = req.params
            const messages = await Message.find({chatId: id});

            res.status(200).json({message: "Found messages!", messages})

        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },

    deleteMessage: async (req, res) => {
        try {
            const {id} = req.params

            const chat = await Chat.findByIdAndDelete(id)
            if(!chat) {
                return res.status(404).json({message: "Chat not found!"})
            }
                        
            const messages = await Message.deleteMany({chatId: id});

            messages.length > 0 && messages.forEach(message => {
                if(message.file !== "") {
                    fs.unlink(path.join('../', 'public', message.file), err => {
                        if(err) {
                            console.log(err);                           
                            throw err
                        }
                    })
                }
            });

            res.status(200).json({message: "Chat deleted!", chat})
           
        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    }
}


export default messageCtrl;