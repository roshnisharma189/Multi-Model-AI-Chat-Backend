// getRecentChat:top 20 ,getSingleChat, createChat, deleteChat

import express from "express";
import authUserMiddleware from "../Middleware/authUserMiddleware.js";
import { getRecentChat,getSingleChat,createChat,deleteChat } from "../controller/chatController.js";
import authenticatedRateLimiter from "../Middleware/authenticatedRateLimiter.js";
import loadUserMiddleware from "../Middleware/loadUserMiddleware.js";

const chatRouter= express.Router();
// authenticate before all crud 
chatRouter.use(authUserMiddleware);
// apply on all 
chatRouter.use(authenticatedRateLimiter);
chatRouter.use(loadUserMiddleware);

chatRouter.get("/getRecentChat",getRecentChat);
//creates new chat schema 
chatRouter.post("/createChat",createChat);
chatRouter.get("/:chatId",getSingleChat);
chatRouter.delete("/:chatId",deleteChat);

export default chatRouter;