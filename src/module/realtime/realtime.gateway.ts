import { Server } from "socket.io"
import { Server as httpServerType } from "node:http"
import { redisService, RedisService, TokenService } from "../../common/service"
import { IAuthSocket } from "../../common/types/express.type"
import { chatGateway } from "../chat"


export class RealTimeGateway {

    private io! :Server
    private tokenService:TokenService
    private redisService:RedisService
    constructor(){
        this.tokenService=new TokenService()
        this.redisService = redisService
    }

    authentication = async(socket: IAuthSocket, next:any)=>{
                try {
                   const {user,decoded} = await  this.tokenService.decodeToken(socket.handshake.auth.authorization || socket.handshake.headers.authorization)
                  console.log({user:user._id,socketId: socket.id })
                  socket.data={user,decoded}
                  await this.redisService.addSocket(user._id , socket.id)
                  next()
                } catch (error) {
                  next(error)
                }
              }

    initializeIo = (httpServer:httpServerType)=>{
         this.io = new Server(httpServer,{
              cors:{origin:"*"}
            })
              this.io.use(this.authentication)
              
            this.io.on("connection",async(socket: IAuthSocket)=>{
            //  console.log(socket.data.decoded);
              console.log({connections:await this.redisService.getSockets(socket.data.user._id )});
        
                 chatGateway.registerEvent(socket , this.io)
        
              socket.on("disconnect",async()=>{
                console.log(socket.data.user._id ,socket.id);
                await this.redisService.removeSocket(socket.data.user._id ,socket.id)
                const connections =await this.redisService.getSockets(socket.data.user._id )||[]
                    if (connections.length <1) {
                      this.io.emit("offline_user", {userId: socket.data.user._id})
                    }
              })
            })
    }

    getIo(){
      return this.io
    }
}

export const realTimeGateway= new RealTimeGateway()