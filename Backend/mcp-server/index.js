import "dotenv/config";
import mongoose from "mongoose";
import {z} from "zod";
import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {StdioServerTransport} from "@modelcontextprotocol/sdk/server/stdio.js";
import {Ticket, nextTicketId, CATEGORIES, PRIORITIES} from "./ticketModel.js";



mongoose
       .connect(process.env.MONGODB_URI)
       .then(()=>console.error("Connected to MongoDB"))
       .catch((err)=>console.error("MongoDB connection failed", err.message));


const server = new McpServer({name: "nova-ticketing", version:"1.0.0"});

const ok=(text)=>({
    content: [{type:"text",text}]
});

const fail=(text)=>({
         content:[{type:"text",text}],isError:true
});

server.registerTool(
    "create_ticket",
    {
        description:
        "Create a new IT/HR support ticket. use only when the user clearly asks to raise a ticket, "+ "or agrees to raise one after you could not solve their problem from the knowledge base.",
        inputSchema:{
               userId:z.string().min(1),
               category:z.enum(CATEGORIES),
               priority:z.enum(PRIORITIES),
               summary:z.string().min(5).max(120),
               description:z.string().min(10).max(1000),
        },
    },

    async ({userId, category, priority, summary,description}) => {
        try {
            const ticketId = await nextTicketId();
            const t = await Ticket.create({ticketId, userId, category, priority, summary,description});
            return ok(JSON.stringify({ticketId: t.ticketId, status:t.status,category,priority,summary}));

        } catch(e){
            console.error("[create_ticket]",e.message);
            return fail("Could not create the ticket right now.");
        }
    }
);


server.registerTool(
    "get_ticket_status",{
        description: "Get the current status of one support ticket by its ID(format T-1001).",
        inputSchema:
        {
            userId:z.string().min(1),
            ticketId:z.string().regex(/^T-\d{4,}$/,"Ticket ID must look like T-1001"),
        },
    },

    async({userId, ticketId})=>{
        try{
            const t=await Ticket.findOne({ticketId, userId});
            if(!t)return fail("No ticket with that ID was found for this user.");
            return ok(
                JSON.stringify({ticketId:t.ticketId,status:t.status,category:t.category, priority:t.priority,summary:t.summary,createdAt:t.createdAt,updatedAt:t.updatedAt})
            );
        }catch(err){
                   console.error("[get_ticket_status]",err.message);
                   return fail("Could not look up the ticket right now.");
        }
    });

    await server.connect(new StdioServerTransport());
    console.error("[mcp-server] ready");