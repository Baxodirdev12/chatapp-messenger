import User from '../model/userModel.js';
import Message from '../model/messageModel.js';

import fs from 'fs';
import path from 'path';

const userCtrl = {
    getAll: async (req, res) => {
        try {
            const users = await User.find().select('-password')
            res.status(200).json({message: "All users", users})

        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },

    getOne: async (req, res) => {
        try {
            const {id} = req.params
            const user = await User.findById(id).select('-password')
            if(!user) {
                return res.status(404).json({message: "User not found!"})
            }
            
            res.status(200).json({message: "Found User!", user})

        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },

    deleteUser: async (req, res) => {
        try {
            const {id} = req.params
            if(id == req.user._id || req.userIsAdmin) {
                
                const user = await User.findByIdAndDelete(id)
                if(!user) {
                    return res.status(404).json({message: "User not found!"})
                }

                if(user.profilePicture !== "") {
                    fs.unlink(path.join('src', 'public', user.profilePicture), err => {
                        if(err) {
                            console.log(err);                           
                            throw err
                        }
                    })
                }
                
                await Message.deleteMany({senderId: id})

                res.status(200).json({message: "User deleted!", user})
            } else {
                res.status(401).send({message: "Accsess denaid!"})
            }

        } catch (error) {
            res.status(503).json({message: error.message})
            console.log(error);            
        }
    },
}


export default userCtrl;