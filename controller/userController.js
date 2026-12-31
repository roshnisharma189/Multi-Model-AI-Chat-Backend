// login,signup,logout,profile: user related api 
import User from "../model/userSchema.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"
import  {signupSchema,loginSchema} from "../validators/userValidators.js";
import Chat from "../model/chatSchema.js";
import Message from "../model/messageSchema.js"
import { redisClient } from "../config/redis.js";

const createToken =(id,email)=>{
                                    //    throw err 
    if(!process.env.JWT_SECRET){
        throw new Error("JWT Secret key is missing");
    }
    const token=jwt.sign({id,email},process.env.JWT_SECRET,{expiresIn:"1hr"});
    return token;
}

const cookiesOption= {
    httpOnly:true,
    secure:false,
    maxAge:60*60*1000
}



export const signup= async (req ,res)=>{
                            //   try to handle all client side error in try block 
    try{          
        // validate all this data 

        const result= signupSchema.safeParse(req.body);
                            // don't throw error ,return object(!result.success)---->pass/fail validator
        if(!result.success){
             return res.status(400).json({
                message:result.error.issues[0].message
            })
        }
        const{name,age,email,password}=result.data;

        // const{name,age,email,password}=req.body;
        // if(!name || !email || !password){
        //     return res.status(400).json({
        //         message: "email, password or name some data is missing "
        //     })
        // }
// http status code 
// check this email already exist not 
         const user = await User.findOne({email});

         if(user){
            return res.status(409).json({
                message:"email Id already exist"
            })
         }

         const hashPassword = await bcrypt.hash(password,12);
         const userCreated=await  User.create({
            name,
            age,
            email,
            password:hashPassword
         });

        // payload,token created 
        const token=createToken(userCreated._id,email);
        res.cookie("token",token,cookiesOption);
        res.status(201).json({
            message:"User created successfully",
            name,
            age,
            email
        });
    }
                                 //   try to handle all backend (few client side) error in catch block 
    catch(err){                     
                                                // err handle here----------for me in backend------------for user in frontend 
        console.log(err);
        res.status(500).json({
            message:"Internal server error"
        })

    }

}

export const login= async (req ,res)=>{
    try{
        const result= loginSchema.safeParse(req.body);
         if(!result.success){
             return res.status(400).json({
                message:result.error.issues[0].message
            })
        } 

         const {email,password}= result.data;
        //  const {email,password}= req.body;
        //  if(!email || !password){
        //     return res.status(400).json({
        //         message:"email,password or some filed are missing"
        //     })
        //  }

        //  verify the password
        const existingUser = await User.findOne({email});
        if(!existingUser){
                                        //    not 404(not found hacker hint)--------> use 401(unauthorized)
            return res.status(401).json({
                message:"invalid Credentials"
            })
        }

        // match the password 
        const isMatch = await bcrypt.compare(password,existingUser.password);

        if(!isMatch){
            return res.status(401).json({
                message:"invalid cretentials"
            }) 
        }

        const token = createToken(existingUser._id,email);
        res.cookie("token",token,cookiesOption);
        res.status(200).json({
            message:"User logged in successfully",
            name:existingUser.name,
            age:existingUser.age,
            email:existingUser.email,
            usage:existingUser.usage
        })
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"internal server error"
        });

    }

}
export const logout= async (req ,res)=>{
    // logout 

    // keep block listed token in Redis 
    // "blockList:token,blocked,ttl

    try{

        if(req.token){
            const token = req.token;
            const payload = req.tokenPayload;
            
            // ttl remainingTime-->(payloadTime - currentTime)
            // Date.now()--->currentTime in millisecond---> /1000 to get in second
            const currentTime = Math.floor(Date.now() / 1000);
            const remainingTime = payload.exp - currentTime;

            if (remainingTime > 0) {
                await redisClient.set(
                    `blocklist:${token}`,
                    "blocked",
                    {
                        EX: remainingTime
                    }
                );
            }
        }

        res.clearCookie("token",{
            httpOnly: true,
            secure: false,
        })

        res.status(200).json({
            message: "User Logged Out Successfully"
        })
    }
    catch(error){
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
    

} 
                                            //   want, only i will see my profile---->authenticated--->only self profile can access----->verify by token 
// export const profile= async (req ,res)=>{
//                                             //    can access anyone profile through email only 
//     try{
//         const {email} = req.body;
//    if(!email){
//     return res.status(400).json({
//         message:"email is missing"
//     })
//    }
     
//    const existingUser=await User.findOne({email});
//    if(!existingUser){
//     return res.status(401).json({
//         message:"invalid email"
//     })
//    }
//                                         //  what's show to user 
//    res.status(200).json({
//       name:existingUser.name,
//       age:existingUser.age,
//       email:existingUser.email,
//       usage:existingUser.usage
//    })
//     }

//     catch(err){
//         console.log(err);
//         res.status(500).json({
//             message:"internal server error"
//         })
//     }
    


// }
                                            //   user already authenticated by middleware now send it's profile info
                                            // call to db to search user by (email,id)
export const profile = async(req,res)=>{
    try{
      res.status(200).json({
      name:req.user.name,
      age:req.user.age,
      email:req.user.email,
      usage:req.user.usage
   })
    }

    catch(err){
        console.log(err);
        res.status(500).json({
            message:"internal server error"
        })
}
}


export const deleteAccount = async (req,res)=>{
    try{
        
        // find all the chatID which belong to user

        // Delete all the messages which belongs to the chatID: Messages Delete
        // Delete all the chatID which belong to this user: Delete wo ChatID; user belong
        // Delete user Profile: is user By its ID
    const userId = req.user._id;
                    


    await Message.deleteMany({
    userId
    });

    await Chat.deleteMany({
      userId
    });

    await User.deleteOne({
      _id: userId
    });

    res.clearCookie("token", {
      httpOnly: true,
      secure: false,
    });

    res.status(200).json({
      message: "Account deleted successfully"
    });
    }
    catch(err){
        res.status(500).json({
            messages: "Internal Server Error"
        })
    }
}