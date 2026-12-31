import express from "express";
import authUserMiddleware from "../Middleware/authUserMiddleware.js"
import { getMessage,sendMessage } from "../controller/messageController.js";
import authenticatedRateLimiter from "../Middleware/authenticatedRateLimiter.js";
import tokenUsageMiddleware from "../Middleware/tokenUsageMiddleware.js";
import loadUserMiddleware from "../Middleware/loadUserMiddleware.js";

const messageRouter=express.Router();
messageRouter.use(authUserMiddleware);
// apply on all 
messageRouter.use(authenticatedRateLimiter);
// getmessage,sendmessage
// creates new chatId on URL 
messageRouter.post("/",tokenUsageMiddleware,loadUserMiddleware,sendMessage);
messageRouter.get("/:chatId",loadUserMiddleware,getMessage);
messageRouter.post("/:chatId",tokenUsageMiddleware,loadUserMiddleware,sendMessage);


export default messageRouter;