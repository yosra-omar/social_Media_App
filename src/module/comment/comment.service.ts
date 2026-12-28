import { HydratedDocument, Types } from "mongoose";
import { notificationService, NotificationService, redisService, RedisService, s3Service, S3Service } from "../../common/service";
 import { IComment, IPaginate, IPost, IUser } from "../../common/interfaces";
 import {   BadRequestException, NotFoundException } from "../../common/exception";
import { CommentRepository, PostRepository, UserRepository } from "../../DB/repository";
import { CreateCommentBodyDto, CreateCommentParamsDto, CreateReplyOnCommentBodyDto, CreateReplyOnCommentParamsDto, DeleteCommentParamsDto, ReactCommentParamsDto, ReactCommentQueryDto } from "./comment.dto";
import { getAvailability } from "../../common/utils/post";
import { PaginateDto } from "../../common/validation";

 
export class  CommentService {
     private readonly redis :RedisService
    private readonly userRepository  :  UserRepository
    private readonly commentRepository  :  CommentRepository
    private readonly postRepository  :  PostRepository
    private readonly  notification  :  NotificationService
    private readonly  s3 : S3Service
     constructor(){
         this.userRepository = new UserRepository() 
        this.commentRepository = new CommentRepository() 
        this.postRepository = new PostRepository() 
       this.redis =redisService
        this.s3 = s3Service
        this.notification =  notificationService
     }

     public async createComment ({postId}:CreateCommentParamsDto,data:CreateCommentBodyDto,user:HydratedDocument<IUser>):Promise<IComment>{
      const {content , files ,tags }=data;

       const post = await this.postRepository.findOne({
            filter: {
                _id: postId,
                $or: getAvailability(user)
            }
        });

        if (!post) {
            throw new NotFoundException("Fail to find matched post‼️");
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
         mentions.push(Types.ObjectId.createFromHexString(tag));
        ( await this.redis.getFCMs(tag) ||[] ).map(token => {return FCM_Tokens.push(token)})
      }
      }

      const folderId = post.folderId;
      let attachments:string[] =[] ;
      if (files?.length) {
        attachments= await this.s3.uploadAssets({
            files: files as Express.Multer.File[],
            path:`Post/${folderId}`
         })
      }

      let comment;
         try {
         comment = await this.commentRepository.createOne({ 
          data: {
            createdBy:user._id,
            content :content as string ,
             attachments,
             postId:post._id,
             tags: mentions,
            }
          });
         } catch (error) {
         if (attachments.length) {
            await this.s3.deleteAssets({ Keys: attachments.map(Key => ({ Key })) });
         }
         throw error;
         }
 
         if (FCM_Tokens?.length) {
            await this.notification.sendNotifications({
               tokens:FCM_Tokens,
               data:{
                  title:"Post Mention",
                  body:JSON.stringify({
                     message:`${user.username} is mention you this  comment`,
                     postId :post._id,
                     commentId:comment._id
                  })
               }
            })
         }
      return   comment.toJSON();
   } 

    public async replyOnComment ({postId, commentId}:CreateReplyOnCommentParamsDto,data: CreateReplyOnCommentBodyDto,user:HydratedDocument<IUser>):Promise<IComment>{
      const {content , files ,tags }=data;

       const  comment = await this.commentRepository.findOne({
            filter: {
                _id: commentId,
                postId:postId
             },
             options:{
               populate:[{
                  path:"postId",
                  match:{
                     $or:getAvailability(user)
                  }
               }]
             }
        });

         if (!comment?.postId) {
            throw new NotFoundException("Fail to find matched comment ");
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
         mentions.push(Types.ObjectId.createFromHexString(tag));
        ( await this.redis.getFCMs(tag) ||[] ).map(token => {return FCM_Tokens.push(token)})
      }
      }

      const post = comment.postId as HydratedDocument<IPost>
      const folderId = post.folderId;
      let attachments:string[] =[] ;
      if (files?.length) {
        attachments= await this.s3.uploadAssets({
            files: files as Express.Multer.File[],
            path:`Post/${folderId}`
         })
      }

      const  reply = await this.commentRepository.createOne({
         data:{
            createdBy:user._id,
            content :content as string ,
             attachments,
             postId:post._id,
             commentId:comment._id,
             tags: mentions,
         }
      })

         if (!reply) {
            if (attachments.length) {
               await this.s3.deleteAssets({
                  Keys:attachments.map(ele =>{return {Key: ele}})
               })
            }
            throw new BadRequestException("fail to create comment reply ☹️")
         }
         if (FCM_Tokens?.length) {
            await this.notification.sendNotifications({
               tokens:FCM_Tokens,
               data:{
                  title:"Post Mention",
                  body:JSON.stringify({
                     message:`${user.username} is mention you this  comment reply`,
                     postId :post._id,
                      replyId: reply._id
                  })
               }
            })
         }
      return  reply.toJSON();
   } 


       public async commentReact ({ postId,commentId }: ReactCommentParamsDto,{react}:ReactCommentQueryDto ,user:HydratedDocument<IUser>):Promise<IComment>{
         const post = await this.postRepository.findOne({
            filter: { _id: postId, $or: getAvailability(user) },
            });
            if (!post) throw new NotFoundException("Post not found");

            const  comment = await this.commentRepository.findOneAndUpdate({
               filter:{
                  _id: commentId,
                  postId
                },
               update:{
                  $set:{
                     reactions:{
                         $concatArrays: [
                       {
                        $filter: {
                           input: { $ifNull: ["$reactions", []] },
                           cond: { $ne: ["$$this.userId", user._id] },
                        },
                     },
                      react ? [{ userId: user._id, type: react }] : [],
                  ],
              }
                  }
                },
             options: { new: true, updatePipeline: true },
            })
   
            if (!comment) {
               throw new NotFoundException("Fail to found matching  comment😒")
            }
            return comment.toJSON()
       }
   

    public async getCommentReplies ({page , size,search}: PaginateDto,{postId, commentId}:CreateReplyOnCommentParamsDto, user:HydratedDocument<IUser>):Promise<IPaginate<IComment>>{

       const  comment = await this.commentRepository.findOne({
            filter: {
                _id: commentId,
                postId:postId
             },
             options:{
               populate:[{
                  path:"postId",
                  match:{
                     $or:getAvailability(user)
                  }
               }]
             }
        });

         if (!comment?.postId) {
            throw new NotFoundException("Fail to find matched comment ");
        }

       const   replies = await this.commentRepository.paginate({
          filter: {
               commentId: comment._id,
               postId,
                  ...(search?.length? { content: { $regex: search, $options: "i" } }: {})
             },
             size,page,
             options:{
                populate:[{path:"reply" , populate:[{path: "reply"}]}],
             }
        });

         if (!replies) {
            throw new NotFoundException("Fail to find  reply comment ");
        }
     
      return  replies;
   } 

   public async deleteComment({ postId, commentId }: DeleteCommentParamsDto, user: HydratedDocument<IUser>): Promise<string> {
     
      const comment = await this.commentRepository.findOneAndUpdate({
         filter: {
            _id: commentId,
            postId,
            createdBy: user._id,
            deletedAt: { $exists: false },
         },
         update: { deletedAt: new Date(), deletedBy: user._id },
      });

      if (!comment) {
         throw new NotFoundException("Fail to find matched comment");
      }

      return "Comment deleted successfully";
      }

   public async restoreComment(
      { postId, commentId }: DeleteCommentParamsDto,
      user: HydratedDocument<IUser>
      ): Promise<string> {
      const comment = await this.commentRepository.findOneAndUpdate({
         filter: {
            _id: commentId,
            postId,
            createdBy: user._id,
            deletedAt: { $exists: true },
            paranoid: false, // حسب الـ hook عندك، عشان يشوف الـ soft-deleted
         },
         update: { $unset: { deletedAt: 1, deletedBy: 1 } },
      });

      if (!comment) {
         throw new NotFoundException("Fail to find matched comment");
      }

      return "Comment restored successfully";
      }
}

export const commentService =  new CommentService()