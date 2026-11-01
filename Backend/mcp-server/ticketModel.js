import mongoose from "mongoose";

export const CATEGORIES=["Network","Hardware","Software","Access","Email","HR-Systems"];
export const PRIORITIES=["P1","P2","P3","P4"];
export const STATUSES=["Open","In Progress","Waiting for User","Resolved","Closed"];


const ticketSchema= new mongoose.Schema({
    ticketId:{
        type:String,
        required:true,
        unique:true
    },
       userId: {
            type: String,
            required: true,
            index: true

        },
        category: {
            type: String,
            enum: CATEGORIES,
            required: true
        },
        priority: {
            type: String,
            enum: PRIORITIES,
            required: true
        },
        summary:{
            type: String,
            required: true
        },
        description:{
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: STATUSES,
            default: "Open"
        }
    },
        {timestamps: true}
    );

        
export const Ticket=mongoose.Model.Ticket || mongoose.model("Ticket", ticketSchema);

export async function nextTicketId(){
    const last=await Ticket.findOne().sort({createdAt:-1}).select("ticketId");
    const lastNum=last? parseInt(last.ticketId.split("-")[1],10):1000;
    return `T-${lastNum+1}`;
}