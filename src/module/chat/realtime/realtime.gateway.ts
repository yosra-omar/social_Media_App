import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/types/express.type";
import { chatEvent, ChatEvent } from "./chat.event";


export class ChatGateway {
    private chatEvent: ChatEvent
    constructor(){
        this.chatEvent=chatEvent
    }

    registerEvent=(socket:IAuthSocket, io:Server)=>{
           this.chatEvent.sayHi(socket)
           this.chatEvent.sendMessage(socket,io)
           this.chatEvent.sendGroupMessage(socket,io)
           this.chatEvent.join_room(socket,io)
    }

 }

export const chatGateway= new ChatGateway()