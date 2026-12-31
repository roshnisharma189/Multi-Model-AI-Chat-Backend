// getRecentChat:top 20 ,getSingleChat, createChat, deleteChat
// req.user: have all info from authUserMiddleware---------> fetch last 20 chats 
import Chat from "../model/chatSchema.js";
import Message from "../model/messageSchema.js";
import mongoose from "mongoose";
export const getRecentChat= async(req,res)=>{
    try{
        const chats= await Chat.find({userId:req.user._id}).select("topic model messageCount usage updatedAt createdAt").sort({updatedAt:-1})
        .limit(20);

        res.status(200).json({
            message:"your all recent chats",
            chats
        })

    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal server error"
        })
    }

}

export const getSingleChat= async(req,res)=>{
     try{
        const{chatId}=req.params;
        if(!mongoose.Types.ObjectId.isValid(chatId)){
            return res.status(400).json({
                message:"Invalid chat id"
            })
        }

        const chat = await Chat.findOne({_id:chatId, userId:req.user._id});
        
        if(!chat){
            return res.status(404).json({
                message:"Sorry data not found"
            })
        }

        res.status(200).json({
            chatId:chat._id,
            userId:chat.userId,
            topic:chat.topic,
            usage:chat.usage
        })
        

    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}
                                            //    creates new chat scheme 
export const createChat= async(req,res)=>{
     try{
            //  check correct model name sended by the user in frontend?  opus4.8----->ksdcjhdcshck
            //user not only access website UI throw frontend , model request can be sended throw POSTMAN or terminal
        const { model } = req.body ?? {};
        // opus4.8 , sol4.2 
        if(!model){
            return res.status(400).json({
                message:"model name is missing"
            })
        }
     
     const chats = await Chat.create({
        userId: req.user._id,
        model,
     })   

     res.status(201).json({
        chatId:chats._id,
        userId:req.user._id,
        model,
        topic:chats.topic,
        createdAt:chats.createdAt
     })

    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}
                                            // delete both chat and chatSchema
export const deleteChat= async(req,res)=>{
     try{
         const {chatId}=req.params;
         if(!mongoose.Types.ObjectId.isValid(chatId)){
            return res.status(400).json({
                message:"Invalid chat id"
            })
         }

         const chat= await Chat.findOne({_id:chatId, userId:req.user._id });
         if(!chat){
            return res.status(403).json({
                message:"You are not allowed to do this"
            })
         };

         await Message.deleteMany({
            chatId: chat._id
         })

         await Chat.deleteOne({
            _id: chatId
         });
         
         res.status(200).json({
            message:"Your chat deleted successfully"
         })
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"Internal server error"
        })
    }
}