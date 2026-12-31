import jwt from "jsonwebtoken";
import { redisClient } from "../config/redis.js";

const authUserMiddleware = async (req, res, next) => {
  try {
    const { token } = req.cookies ?? {};

    if (!token) {
      return res.status(401).json({
        message: "You need to login First",
      });
    }

    //   check is token missing?

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    //   1st verify token in db server
    //then check is token present in Redis blockList? if yes reject it

    const blockedToken = await redisClient.get(`blocklist:${token}`);

    if (blockedToken) {
      return res.status(401).json({
        message: "Please login again",
      });
    }
     
    // using db to fetch data then apply ratelimiter, So Redis usage get wastage
    // can't use ratelimiter 1st bcoz user id ,token verification done in authen 
    // so remove this 


    // const existingUser = await User.findById(payload.id);

    // if (!existingUser) {
    //   return res.status(404).json({
    //     message: "user doesn't exist",
    //   });
    // }

    
    //   so no need to call db for user again to fetch info by (User-->Profile)
    req.userId = payload.id;
    req.token = token;
    req.tokenPayload = payload;

    next();

  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "internal server error",
    });
  }
};

export default authUserMiddleware;
