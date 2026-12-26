import { HydratedDocument, Types } from "mongoose";
import { IChat, IUser } from "../../common/interfaces";
import { ChatRepository, UserRepository } from "../../DB/repository";
import { toObjectId } from "../../common/utils/objectId";
import { NotFoundException } from "../../common/exception";
import { ChatEnum } from "../../common/enums";
import { s3Service, S3Service } from "../../common/service";
import { randomUUID } from "node:crypto";



export class ChatService {
    private chatRepository : ChatRepository
    private userRepository : UserRepository
    private  s3Service :  S3Service
    constructor(){
        this.chatRepository=new ChatRepository()
        this.userRepository = new UserRepository()
        this.s3Service = s3Service
    }

    sayHi=()=>{
        return "BE TO FE"
    }

   async getChat(participantId :string,{page, size}:{page?:string,size?:string} ,user:HydratedDocument<IUser>):Promise<IChat>{
        const chat = await this.chatRepository.findOneChat({
            filter:{
                participants:{$all:[user._id ,toObjectId (participantId)]}
            },
            options:{
                populate:[{path:"participants"}]
            },
            page,size
        })
        if ( !chat) {
            throw new NotFoundException("fail to find matching conversion")
        }
        return chat.toJSON();
    }

     async sendMessage({sendTo,content}:{sendTo:string,content:string}, user:HydratedDocument<IUser>):Promise<void>{
        
         let chat = await this.chatRepository.findOneAndUpdate({
            filter:{
                participants:{$all:[user._id,toObjectId(sendTo)]},
                type:ChatEnum.ovo
            },
            update:{
                $addToSet:{
                    messages:{
                        content,
                        createdBy:user._id
                    }
                }
            }
        })

        if (!chat) {
            chat=await this.chatRepository.createOne({
                data:{
                    participants:[user._id,toObjectId(sendTo)],
                    createdBy:user._id,
                    type:ChatEnum.ovo,
                    messages:[{
                        content,
                        createdBy:user._id
                    }]
                }
            })
        }
        return  ;
    }

     async createGroup({ participantIds=[], group}:{ participantIds:string[]|Types.ObjectId[], group:string}, user:HydratedDocument<IUser>, file?:Express.Multer.File):Promise<IChat>{
        
         participantIds=[...new Set(participantIds.map(ele => {return toObjectId(ele as string)}))]
 
         const users = await this.userRepository.find({filter:{_id:{$in :participantIds} , friends:{$in:[user._id]}}})
          if (users.length != participantIds.length) {
            throw new NotFoundException("fail to find all participants")
         }
         const roomId = randomUUID()
         const path=`Chat/group/${roomId}`
          let group_image!:string
         if (file) {
            group_image= await this.s3Service.uploadAsset({
                path,
                file
            })
         }

        const chattingGroup =await this.chatRepository.createOne({
                data:{
                    participants:[user._id,...participantIds],
                    createdBy:user._id,
                    type:ChatEnum.ovm,
                    messages:[],
                    group_image,
                    group,
                    roomId
                }
            })
        
        return  chattingGroup.toJSON();
    }

    async getGroupChat(groupId :string,{page, size}:{page?:string,size?:string} ,user:HydratedDocument<IUser>):Promise<IChat>{
        const chat = await this.chatRepository.findOneChat({
            filter:{
                _id:toObjectId(groupId),
                participants:{$all:[user._id ]},
                type:ChatEnum.ovm
            },
            options:{
                populate:[{path:"participants"},{path:"messages.createdBy"}]
            },
            page,size
        })
        if ( !chat) {
            throw new NotFoundException("fail to find matching conversion")
        }
        return chat.toJSON();
    }

      async sendGroupMessage({ groupId,content}:{ groupId:string,content:string}, user:HydratedDocument<IUser>):Promise<string>{
        
         const chat = await this.chatRepository.findOneAndUpdate({
            filter:{
                _id:toObjectId(groupId),
                participants:{$all:[user._id]},
                type:ChatEnum.ovm
            },
            update:{
                $addToSet:{
                    messages:{
                        content,
                        createdBy:user._id
                    }
                }
            }
        })

        if (!chat) {
            throw new NotFoundException("fail to found group or not member of group")
        }
        return  chat.roomId;
    }

}

export const chatService= new ChatService()