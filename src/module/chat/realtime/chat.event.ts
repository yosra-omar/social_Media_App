import { Server } from "socket.io";
import { redisService, RedisService } from "../../../common/service";
import { IAuthSocket } from "../../../common/types/express.type";
import { SocketValidation } from "../../../middleware";
import { chatService, ChatService } from "../chat.service";
import * as validators from "../chat.validation";


// controller realtime
export class ChatEvent {
    private chatService:ChatService
    private redisService: RedisService
    constructor(){
        this.chatService = chatService
        this.redisService=redisService
    }

    sayHi = async(socket:IAuthSocket)=>{
        return socket.on("sayHi",async(data:{name:string})=>{
               try {
                await SocketValidation<{name:string}>(validators.sayHi, data)
                const result =  this.chatService.sayHi()
                 console.log({result});
              socket.emit("sayHi",result );
            
               } catch (error) {
                socket.emit("custom_error", error)
               }
              })
    }

    sendMessage=(socket:IAuthSocket, io:Server)=>{
        return socket.on("sendMessage", async({sendTo, content}:{sendTo:string,content:string})=>{
             try {
             await this.chatService.sendMessage({sendTo, content}, socket.data.user)
            io.to(await this.redisService.getSockets(socket.data.user._id)).emit("successMessage",{content,sendTo})
            const receiverSocketIds = await this.redisService.getSockets(socket.data.user._id);
            if (receiverSocketIds.length) {
               socket.to(receiverSocketIds).emit("newMessage",{content, from:socket.data.user})

            }
        } catch (error) {
            socket.emit("custom_error" , error)
        }
        })
    }

     sendGroupMessage=(socket:IAuthSocket, io:Server)=>{
        return socket.on("sendGroupMessage", async({ groupId,content}:{groupId:string,content:string})=>{
             try {
            const roomId= await this.chatService.sendGroupMessage({groupId, content}, socket.data.user)
            io.to(await this.redisService.getSockets(socket.data.user._id)).emit("successMessage",{content,sendTo:groupId})
            socket.to( roomId).emit("newMessage",{ content, groupId})
            
        } catch (error) {
            socket.emit("custom_error" , error)
        }
        })
    }

      join_room=(socket:IAuthSocket, io:Server)=>{
        return socket.on("join_room", async({ roomId}:{roomId:string })=>{
             try {
                console.log({socket:socket.data.user._id, roomId});
                
              socket.join(roomId)
        } catch (error) {
            socket.emit("custom_error" ,error)
        }
        })
    }
}


export const chatEvent = new ChatEvent()