import "dotenv/config";
import express from "express";
import connectDB from "./config/database.js";
import {connectRedis}  from "./config/redis.js";
import userRouter from "./routes/userRouter.js";
import messageRouter from "./routes/messageRouter.js";
import cookieParser from "cookie-parser";
import chatRouter from "./routes/chatRouter.js";


const app = express();

// fake api created 
// app.use("/",(req,res)=>{
//   res.json("hello");
// });

app.use(express.json());
app.use(cookieParser()); 

app.use("/user",userRouter);
// http:localhost/user/profile 

app.use("/msg",messageRouter);
// http:localhost/msg/read

app.use("/chat",chatRouter);
// http:localhost/chat/getRecentChat

// login,signup,logout,profile: user related api 
// chat api:
// message api:

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    app.listen(process.env.PORT, () => {
      console.log(`Server has started listening at port 3000 ${process.env.PORT}`);
    });
                                        //    handle db.js error here 
  } catch (err) {
    console.log(err);
  }
};

startServer();
// server start, server listen