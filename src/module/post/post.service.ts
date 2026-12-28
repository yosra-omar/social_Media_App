import { HydratedDocument, PopulateOptions, Types } from "mongoose";
import { notificationService, NotificationService, redisService, RedisService, s3Service, S3Service } from "../../common/service";
 import { IPaginate, IPost, IUser } from "../../common/interfaces";
 import {   BadRequestException, NotFoundException } from "../../common/exception";
import { CommentRepository, PostRepository, UserRepository } from "../../DB/repository";
import { CreatePostBodyDto, PostIdParamsDto, ReactPostParamsDto, ReactPostQueryDto, UpdatePostBodyDto, UpdatePostParamsDto } from "./post.dto";
import { randomUUID } from "node:crypto";
 import { getAvailability } from "../../common/utils/post";
import { PaginateDto } from "../../common/validation";
import { toObjectId } from "../../common/utils/objectId";
import { realTimeGateway, RealTimeGateway } from "../realtime";
  
 
export class  PostService {
   private populate :PopulateOptions[]=[
            { path: "reactions.userId", select: "firstName lastName username profileImage" },
             { path: "createdBy", select: "firstName lastName username profileImage" },
               { path: "tags", select: "firstName lastName username profileImage" },
             {path:"comments", populate:[{path:"reply" , populate:[{path: "reply"}]}]}]
     private readonly redis :RedisService
    private readonly userRepository  :  UserRepository
    private readonly postRepository  :  PostRepository
    private readonly commentRepository :   CommentRepository
    private readonly  notification  :  NotificationService
    private readonly  s3 : S3Service
    private readonly realTime :RealTimeGateway
     constructor(){
        this.realTime = realTimeGateway
         this.userRepository = new UserRepository() 
        this.postRepository = new PostRepository() 
        this.commentRepository = new  CommentRepository() 
       this.redis =redisService
        this.s3 = s3Service
        this.notification =  notificationService
     }

     public async post ({ postId }: PostIdParamsDto, user:HydratedDocument<IUser>):Promise<IPost>{
         const post = await this.postRepository.findOne({
            filter:{
               _id:postId,
               $or: getAvailability(user),
              },
             options:{
               populate: this.populate
            }
         })
          if (!post) {
         throw new NotFoundException("fail to find matching post")
      }
         return post.toJSON();
     }

     public async createPost (data:CreatePostBodyDto,user:HydratedDocument<IUser>):Promise<IPost>{
      const {content ,availability, files ,tags }=data;

      const mentions:Types.ObjectId[] = [];
      const  FCM_Tokens:string[] = [];
      if (tags?.length) {
         const mentionAccount = await this.userRepository.find({
         filter:{
            _id:{$in:tags}
         }
      })
      if (mentionAccount.length != tags.length) {
         throw new NotFoundException("Fail to found some or all mention account")
      }

      for (const  tag of tags) {
         mentions.push(Types.ObjectId.createFromHexString(tag));
        ( await this.redis.getFCMs(tag) ||[] ).map(token => {return FCM_Tokens.push(token)})
      }
      }

      const folderId =randomUUID()
      let attachments:string[] =[] ;
      if (files?.length) {
        attachments= await this.s3.uploadAssets({
            files: files as Express.Multer.File[],
            path:`Post/${folderId}`
         })
      }
let post;
      try {
         post = await this.postRepository.createOne({
            data: {
               createdBy: user._id,
               content: content as string,
               availability,
               folderId,
               attachments,
               tags: mentions,
            }
         })
         if (!post) throw new BadRequestException("fail to create Post ☹️")
      } catch (error) {
         if (attachments.length) {
            await this.s3.deleteAssets({
               Keys: attachments.map(Key => ({ Key }))
            })
         }
         throw error
      }
        if (FCM_Tokens.length) {
            try {
               await this.notification.sendNotifications({
                  tokens: FCM_Tokens,
                  data: {
                     title: "Post Mention",
                     body: JSON.stringify({
                        message: `${user.username} mentioned you in a post`,
                        postId: post._id
                     })
                  }
               })
            } catch (error) {
               console.error("Failed to send mention notification", error)
            }
}
      return  post.toJSON();
   } 

     public async postList ({page , size,search}: PaginateDto, user:HydratedDocument<IUser>):Promise<IPaginate<IPost>>{
         const posts = await this.postRepository.paginate({
            filter:{
               $or: getAvailability(user),
               ...(search?.length? {content :{$regex:search , $options:"i"}}:{})
            },
            page, size,
            options:{
               populate: this.populate
            }
         })
         
         return posts;
     }

        public async updatePost ( { postId}: UpdatePostParamsDto,data: UpdatePostBodyDto,user:HydratedDocument<IUser>):Promise<IPost>{
      const {content ,availability, files=[] ,tags=[] ,removeFiles=[],removeTags=[]}=data;

      const post = await this.postRepository.findOne({
         filter:{
            _id:postId,
            createdBy:user._id
         }
      })
      if (!post) {
         throw new NotFoundException("fail to find matching post")
      }

      if (!post.content && !content && !files?.length && post.attachments?.length == removeFiles.length) {
         throw new BadRequestException("we cannot leave empty post")
      }
 

      const mentions:Types.ObjectId[] = [];
      const  FCM_Tokens:string[] = [];
      if (tags?.length) {
         const mentionAccount = await this.userRepository.find({
         filter:{
            _id:{$in:tags}
         }
      })
      if (mentionAccount.length != tags.length) {
         throw new NotFoundException("Fail to found some or all mention account")
      }

      for (const  tag of tags) {
         mentions.push(toObjectId(tag));
        ( await this.redis.getFCMs(tag) ||[] ).map(token => {return FCM_Tokens.push(token)})
      }
      }

      const folderId =post.folderId;
      let attachments:string[] =[] ;
      if (files?.length) {
        attachments= await this.s3.uploadAssets({
            files: files as Express.Multer.File[],
            path:`Post/${folderId}`
         })
      }

      const updatePost = await this.postRepository.findOneAndUpdate({
         filter:{_id:postId , createdBy:user._id},
         update:[
            {
               $set:{
                  content:content ? { $literal: content } : "$content",
                  updatedBy:user._id,
                  availability: availability||post.availability,
                  attachments:{
                     $setUnion:[
                        {
                           $setDifference:[
                              "$attachments",
                              removeFiles
                           ]
                        },
                        attachments
                     ]
                  },
                  tags:{
                     $setUnion:[
                        {
                           $setDifference:[
                              "$tags",
                              removeTags.map(ele => {return toObjectId(ele)})
                           ]
                        },
                        mentions
                     ]
                  }
               }
            }
         ]
      })

         if (!updatePost) {
            if (attachments.length) {
               await this.s3.deleteAssets({
                  Keys:attachments.map(ele =>{return {Key: ele}})
               })
            }
            throw new BadRequestException("fail to update Post ☹️")
         }
      const toRemove = removeFiles.filter(key => post.attachments?.includes(key))
         if (toRemove.length) {
               await this.s3.deleteAssets({
                  Keys: toRemove.map(ele =>{return {Key: ele}})
               })
         }

         if (FCM_Tokens?.length) {
            await this.notification.sendNotifications({
               tokens:FCM_Tokens,
               data:{
                  title:"Post Mention",
                  body:JSON.stringify({
                     message:`${user.username} is mention you this post`,
                     postId :post._id
                  })
               }
            })
         }
      return  updatePost.toJSON();
   } 

    public async postReact ({ postId }: ReactPostParamsDto,{react}:ReactPostQueryDto ,user:HydratedDocument<IUser>):Promise<IPost>{
      const withoutMine={
         $filter:{
            input:"$reactions",
            cond:{
               $ne:["$$this.userId" , user._id]
            }
         }
      }
         const post = await this.postRepository.findOneAndUpdate({
            filter:{
               _id:postId,
               $or:getAvailability(user )
            },
            update:[
               {
                  $set: {
                  reactions:
                     react && react !== "none"
                        ? { $concatArrays: [withoutMine, [{ userId: user._id, type: react }]] }
                        : withoutMine,
                  },
               },
            ],
            populate:this.populate
         })

         if (!post) {
            throw new NotFoundException("Fail to found matching post")
         }

         const owner= post.createdBy as HydratedDocument<IUser>
         const socketIds = await this.redis.getSockets(owner._id)
         if (socketIds?.length && react && react !== "none") {
            this.realTime.getIo().to(socketIds).emit("likePost" , {postId , userId:user._id , react})
         }
          return post.toJSON()
    }

     public async GetPostReact ({ postId }: ReactPostParamsDto,{page , size,search}: PaginateDto,user:HydratedDocument<IUser>):Promise<any>{
         const currentPage = Number(page) || 1;
         const pageSize = Number(size) || 10;
         const skip = (currentPage - 1) * pageSize;

         const post = await this.postRepository.findOne({
         filter: { _id: postId, $or: getAvailability(user) },
          projection: {reactions: {$slice: [skip, pageSize]}},
          options: {
            populate: { path: "reactions.userId", select: "username profileImage" },
         },
         });

         if (!post) throw new NotFoundException("Post not found");

         return post.reactions;
            }


   public async deletePost({ postId }: PostIdParamsDto, user: HydratedDocument<IUser>,): Promise<{ message: string }> {
      const post = await this.postRepository.findOne({
         filter: { _id: postId, createdBy: user._id },
      });

      if (!post) {
         throw new NotFoundException('fail to find matching post');
      }

         await this.commentRepository.deleteMany({
         filter: { postId: post._id },
      });

         await this.postRepository.findOneAndDelete({
         filter: { _id: post._id },
      });

      await this.s3.deleteFolderByPrefix({ prefix: `Post/${post.folderId}` })
      return { message: 'post deleted successfully' };
      }
}

export default new PostService()