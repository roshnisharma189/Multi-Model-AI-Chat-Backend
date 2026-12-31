import mongoose from "mongoose";

const connectDB = async () => {                                 
    // try{
    //     await mongoose.connect("mongodb+srv://learnPro11:jlAxSruAElZWcuOd@project1.9hkggns.mongodb.net/ChatGpt");
    //     console.log("connected to database successfully");
    // }
    // catch(err){
    //     console.log("database connection get failed");
    //     console.log(err.message);
    // }
                                                        //    automatically handle error no need to throw error
  const mongoUrl = process.env.MONGO_URL?.trim();

  if (!mongoUrl) {
    console.warn("MONGO_URL is not set. Skipping database connection.");
    return;
  }

  await mongoose.connect(mongoUrl);
  console.log("connected to database successfully");
};

export default connectDB;