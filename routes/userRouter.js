import express from "express";
import  {login,signup,logout,profile,deleteAccount}  from "../controller/userController.js"; 
import authUserMiddleware from "../Middleware/authUserMiddleware.js";
import unauthenticatedRateLimiter from "../Middleware/unauthenticatedRateLimiter.js";
import authenticatedRateLimiter from "../Middleware/authenticatedRateLimiter.js";
import loadUserMiddleware from "../Middleware/loadUserMiddleware.js";

const userRouter=express.Router();

userRouter.post("/login",unauthenticatedRateLimiter,login);
userRouter.post("/signup",unauthenticatedRateLimiter,signup);
userRouter.post("/logout",authUserMiddleware,authenticatedRateLimiter,logout);
userRouter.get("/profile",authUserMiddleware,authenticatedRateLimiter,loadUserMiddleware,profile);
                                                              // middleware 
// userRouter.get("/profile",(req,res,next)=>{
//     // verify token

//     next();
// },profile);
userRouter.delete("/delete",authUserMiddleware,authenticatedRateLimiter,loadUserMiddleware,deleteAccount);

export default userRouter;