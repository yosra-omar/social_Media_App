// import { HydratedDocument, Types } from "mongoose";
// import { notificationService, NotificationService, redisService, RedisService, s3Service, S3Service, TokenService } from "../../common/service";
//  import { IPost, IUser } from "../../common/interfaces";
//  import {   BadRequestException, NotFoundException } from "../../common/exception";
// import { PostRepository, UserRepository } from "../../DB/repository";
// import { createPostBodyDto } from "./post.dto";
// import { randomUUID } from "node:crypto";
// import { AvailabilityEnum } from "../../common/enums";
// import { getAvailability } from "../../common/utils/post";
// import { PaginateDto } from "../../common/validation";
 
 
// export class  PostService {
//     private readonly  tokenService :  TokenService
//     private readonly redis :RedisService
//     private readonly userRepository  :  UserRepository
//     private readonly postRepository  :  PostRepository
//     private readonly  notification  :  NotificationService
//     private readonly  s3 : S3Service
//      constructor(){
//          this.tokenService = new  TokenService()
//         this.userRepository = new UserRepository() 
//         this.postRepository = new PostRepository() 
//        this.redis =redisService
//         this.s3 = s3Service
//         this.notification =  notificationService
//      }

//      public async createPost (data:createPostBodyDto,user:HydratedDocument<IUser>):Promise<IPost>{
//       const {content ,availability, files ,tags }=data;

//       const mentions:Types.ObjectId[] = [];
//       const  FCM_Tokens:string[] = [];
//       if (tags?.length) {
//          const mentionAccount = await this.userRepository.find({
//          filter:{
//             _id:{$in:tags}
//          }
//       })
//       if (mentionAccount.length != tags.length) {
//          throw new NotFoundException("Fail to found some or all mention account")
//       }

//       for (const  tag of tags) {
//          mentions.push(Types.ObjectId.createFromHexString(tag));
//         ( await this.redis.getFCMs(tag) ||[] ).map(token => {return FCM_Tokens.push(token)})
//       }
//       }

//       const folderId =randomUUID()
//       let attachments:string[] =[] ;
//       if (files?.length) {
//         attachments= await this.s3.uploadAssets({
//             files: files as Express.Multer.File[],
//             path:`Post/${folderId}`
//          })
//       }

//       const post = await this.postRepository.createOne({
//          data:{
//             createdBy:user._id,
//             content :content as string ,
//             availability, 
//             folderId,
//             attachments,
//              tags: mentions,
//          }
//       })

//          if (!post) {
//             if (attachments.length) {
//                await this.s3.deleteAssets({
//                   Keys:attachments.map(ele =>{return {Key: ele}})
//                })
//             }
//             throw new BadRequestException("fail to create Post ☹️")
//          }
//          if (FCM_Tokens?.length) {
//             await this.notification.sendNotifications({
//                tokens:FCM_Tokens,
//                data:{
//                   title:"Post Mention",
//                   body:JSON.stringify({
//                      message:`${user.username} is mention you this post`,
//                      postId :post._id
//                   })
//                }
//             })
//          }
//       return  post.toJSON();
//    } 

//    //   public async postList ({page , size,search}: PaginateDto, user:HydratedDocument<IUser>):Promise<IPost[]>{
//    //       const posts = await this.postRepository.paginate({
//    //          filter:{
//    //             $or: getAvailability(user)
//    //          }
//    //       })
//    //       return posts;
//    //   }

// //   async deleteProfile(user :HydratedDocument<IUser>){
// //    console.log("deleting user id:", user._id);

// //     const account = await this.userRepository.deleteOne({filter: {_id : user._id , force: true} })
// //     if(!account.deletedCount){
// //       throw new NotFoundException("inValid account")
// //     }
// //     await this.s3.deleteFolderByPrefix({prefix:`users/${user._id.toString()}`})

// //     return  account;
// //    }
 
// }

// export default new PostService()