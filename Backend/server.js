import express from "express";
import "dotenv/config"; 
import cors from "cors";
import mongoose from "mongoose";
import dns from "dns";
import rateLimit from "express-rate-limit";
import chatRoutes from "./routes/chat.js"; 
import { initMcp } from "./utils/mcpClient.js";


const app = express();
const PORT = 8080;

 // Force using reliable DNS servers for SRV lookups (fixes DNS queryRefused in some networks)
dns.setServers(["8.8.8.8", "8.8.4.4"]); 

app.use(express.json({limit:"10kb"}));
app.use(cors());

app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 30 }));

app.use("/api",(req,res,next)=>{
    const id=req.header("x-user-id");

    if(!id || !/^[0-9a-f-]{36}$/i.test(id)){
        return res.status(400).json({error:"Missing or invalid user id"});
    }

    req.userId=id;
    next();
});

app.use("/api", chatRoutes);

try{
await initMcp();
}catch(err){
    console.error("MCP failed to start, continuing without tools: ", err.message);
}

app.listen(PORT, () => {
    console.log(`server running on ${PORT}`);
     connectDB();
});

const connectDB = async() => {
    try {
        await mongoose.connect(process.env.MONGODB_URI
        );
        console.log("Connected with Database!");
    } catch(err) {
        console.log("Failed to connect with Db", err);
    }
}