import { HydratedDocument, Types } from "mongoose";
import { redisService, RedisService, s3Service, S3Service, TokenService } from "../../common/service";
 import { IChat, IUser } from "../../common/interfaces";
import { ChatEnum, LogoutEnum, StorageApproachEnum, UploadApproachEnum } from "../../common/enums";
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from "../../config/config.service";
import { BadRequestException, ConflictException, NotFoundException } from "../../common/exception";
import { ChatRepository, FriendRequestRepository, UserRepository } from "../../DB/repository";
 import { getAvailability } from "../../common/utils/post";
 import { targetIdUserSchemaDto } from "./user.dto";
 import { toObjectId } from "../../common/utils/objectId";
 
 
export class  UserService {
    private readonly  tokenService :  TokenService
    private readonly redis :RedisService
    private readonly userRepository  :  UserRepository
    private readonly chatRepository : ChatRepository
    private readonly friendRequestRepository : FriendRequestRepository

    private readonly  s3 : S3Service
     constructor(){
         this.tokenService = new  TokenService()
        this.userRepository = new UserRepository()
        this.chatRepository=new ChatRepository()
        this.friendRequestRepository=new FriendRequestRepository()
       this.redis =redisService
        this.s3 = s3Service
     }

    public async profile(user: HydratedDocument<IUser> ):Promise<{user:IUser , groups:HydratedDocument<IChat>[]}>{
      await user.populate([{ path: "friends", select: "firstName lastName slug username profileImage" }])
      const groups = await this.chatRepository.find({filter:{type:ChatEnum.ovm,participants:{$in :[user._id]}}})
    const userData: any = user.toJSON();

   if (userData.profileImage) {
      userData.profileImageUrl = await this.s3.getPreSignedUrl({
         Key: userData.profileImage,
      });
   }

   if (userData.friends?.length) {
    userData.friends = await Promise.all(
      userData.friends.map(async (friend: any) => {
        if (friend.profileImage) {
          friend.profileImageUrl = await this.s3.getPreSignedUrl({ Key: friend.profileImage });
        }
        return friend;
      })
    );
  }
  return  {user: userData,groups};
}
     public async anotherProfile (targetId:string,user: HydratedDocument<IUser> ):Promise<Partial<IUser>>{
      if (user.blockList?.some((id) =>id.toString() === targetId.toString())) {
    throw new NotFoundException("User not found");
  }
       const targetUser = await this.userRepository.findOne({
         filter:{
            _id:targetId,
            blockList:{$ne: user._id},
             $or: getAvailability(user)
         },
        projection: "firstName lastName slug username bio profileImage"
      })
      if (!targetUser) {
         throw new NotFoundException("user not found")
      }
     
  return  targetUser.toJSON();
}

   public async BlockedUsers (user: HydratedDocument<IUser> ):Promise<Partial<IUser>[]>{
           const blockedIds = (user.blockList ?? []) as Types.ObjectId[];
     const usersBlock = await this.userRepository.find({
         filter:{
            _id:{$in: blockedIds},
           },
        projection: "firstName lastName slug username bio profileImage"
      })
      if (!usersBlock.length) {
         throw new NotFoundException("user not found in blockList")
      }
     
  return  usersBlock;
}
   
      async profileImage(file: Express.Multer.File, user: HydratedDocument<IUser>) {
         if (!file) {
            throw new BadRequestException("Profile image is required");
         }
    const {Key}= await this.s3.uploadLargeAsset({
        file,
        path: `users/${user._id.toString()}/profile`,
        storageApproach:StorageApproachEnum.DISK
    });
 
    user.profileImage = Key as string
    await user.save();
    return user.profileImage;
}

   public async profileImageWithPreSignedLink ({ContentType ,Originalname}:{ContentType:string ,Originalname:string},user:HydratedDocument<IUser>):Promise<{user:IUser , url:string}>{
     const oldPic = user.profileImage
      const {Key , url}  = await this.s3.createPreSignedUploadLink({
         ContentType , 
         path:`users/${user._id.toString()}/profile`,
         Originalname
      })
      user.profileImage = Key as string

    // user.profileImage = await this.s3Service.uploadAsset({
    //     file,
    //     path: `users/${user._id.toString()}/profile`,
    //     storageApproach:StorageApproachEnum.DISK
    // });
      await user.save()
      if (oldPic) {
         await this.s3.deleteAsset({Key : oldPic})
      }
      return  { user , url} ;
   }

   public async profileCoverImage (files :Express.Multer.File[],user:HydratedDocument<IUser>){
   const oldUrls = user.profileCoverImages
      const urls  = await this.s3.uploadAssets({
         files, 
         path:`users/${user._id.toString()}/profile/Cover`,
         storageApproach:StorageApproachEnum.DISK,
         uploadApproach:UploadApproachEnum.LARGE
      })
  

      user.profileCoverImages =  urls as string[]
 
      await user.save()
         if (oldUrls?.length) {
            await this.s3.deleteAssets({
               Keys:oldUrls.map(ele => {return {Key : ele}})
            })
         }
      return  { urls} ;
    }

      public async  rotateToken(user:HydratedDocument<IUser>,{ sub ,jti ,iat  }:{iat:number , jti:string , sub:string },issuer:string) {
           const expiredAt = (iat + ACCESS_TOKEN_EXPIRES_IN) * 1000;

    if (expiredAt > Date.now() + 30000) {
        throw new ConflictException("Current access token still valid");
    }
      await this.tokenService.createRevokeToken({
         userId:sub,
         jti,
         ttl:iat+REFRESH_TOKEN_EXPIRES_IN
      })
      return await this.tokenService.createLoginCredentials(user , issuer)

    } 

  async logout(flag: LogoutEnum,user :HydratedDocument<IUser>,{iat , jti ,  sub }:{iat:number , jti:string , sub:string } ):Promise<number>{
      let status=200;
      switch (flag) {
         case  LogoutEnum.ALL:
          user.changeCredentialTime = new Date();
         await user.save();
         await this.redis.deleteKeys(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)))
            break;

         default:
         await this.tokenService.createRevokeToken({userId:sub , jti, ttl:iat+REFRESH_TOKEN_EXPIRES_IN})
             break;
      }
     
      return  status;
   }

   public async sendFriendRequest({targetId}:targetIdUserSchemaDto  ,user: HydratedDocument<IUser>):Promise<{message:string}> {
   
         if ( user._id.toString() == targetId.toString()) {
            throw new BadRequestException("you cannot send request yourself❌")
         }
         const target = await this.userRepository.findOne({
            filter: {
                _id: targetId,
                 deletedAt: { $exists: false } ,
                 blockList:{$ne: user._id}
               },
           })
            if (!target||user.blockList?.some((id) => toObjectId(id as unknown as string).equals(targetId))) {
               throw new NotFoundException("User not found")
            }
            if (user.friends?.some((id)=> toObjectId(id as unknown as string).equals(targetId))) {
                 throw new ConflictException("You are already friends");
            }
            const requestExist= await this.friendRequestRepository.findOne({
               filter:{
                  $or:[
                     {from:user._id ,to:targetId},
                     {from:targetId ,to: user._id},
                  ]
               }
            })
               if (requestExist) {
                  throw new  ConflictException("A friend request already exists")
               }
               
               await this.friendRequestRepository.createOne({
                  data:{
                     from:user._id,
                     to:target._id,

                  }
               })
    return { message: "Friend request sent successfully" };
  }

   public async friendRequestCancel({targetId}:targetIdUserSchemaDto  ,user: HydratedDocument<IUser>):Promise<{message:string}> {
   
            const requestExist= await this.friendRequestRepository.findOneAndDelete({
               filter:{
                     from:user._id ,to:targetId,
                } 
            })
               if (!requestExist) {
                  throw new  NotFoundException("A friend request not exists ‼️")
               }
               
    return { message: "Friend request cancel successfully" };
  }

   public async acceptRequest({targetId}:targetIdUserSchemaDto  ,user: HydratedDocument<IUser>):Promise<{message:string}> {
   
         const requestExist= await this.friendRequestRepository.findOne({
               filter:{
                   from:targetId ,to: user._id,
               }
            })
                if (!requestExist) {
                  throw new  NotFoundException("A friend request not exists")
               }
               
          await Promise.all([
            this.userRepository.updateOne({
               filter:{_id:user._id},
               update: { $addToSet: { friends: requestExist.from } }
            }),
           this.userRepository.updateOne({
               filter:{_id: requestExist.from as string},
               update:{$addToSet:{ friends: requestExist.to}}
            }),
            this.friendRequestRepository.deleteOne({filter:{_id:requestExist._id}})
               ])
          
    return { message: "Friend request accepted" };
  }

     public async rejectRequest({targetId}:targetIdUserSchemaDto  ,user: HydratedDocument<IUser>):Promise<{message:string}> {
   
         const requestExist= await this.friendRequestRepository.findOne({
               filter:{
                  from:targetId ,to: user._id,
               }
            })
               if (!requestExist) {
                  throw new  NotFoundException("A friend request not exists")
               }
               
           await this.friendRequestRepository.deleteOne({filter:{_id:requestExist._id}})
               
          
    return { message: "Friend request rejected " };
  }

     public  async  blockUser({targetId}:targetIdUserSchemaDto  ,user: HydratedDocument<IUser>):Promise<{message:string}> {
   
         if ( user._id.toString() == targetId.toString()) {
            throw new BadRequestException("you cannot blocked your self❌")
         }

         const target = await this.userRepository.findOne({
            filter: {
                _id: targetId, deletedAt: { $exists: false } 
               },
           })
            if (!target) throw new NotFoundException("User not found")

         await Promise.all([
           this.userRepository.updateOne({
            filter:{ _id:user._id,},
            update: {
               $addToSet: { blockList: targetId },
               $pull: { friends: targetId },
            }
         }),
          this.userRepository.updateOne({
            filter:{_id:targetId,},
            update:{
               $pull:{
                  friends: user._id
               }
            }
         }),
         this.friendRequestRepository.deleteMany({
            filter: { $or: [{ from: user._id, to: targetId }, { from: targetId, to: user._id }] },
          })
         ])
    return { message: "User blocked successfully" };
  }

   public async  unBlockUser({targetId}:targetIdUserSchemaDto  ,user: HydratedDocument<IUser>):Promise<{message:string}> {
           await this.userRepository.updateOne({
            filter:{ _id:user._id,},
            update: {
               $pull: { blockList: targetId },
             }
         }) 
   
    return { message: "User unblocked  successfully" };
  } 

  async deleteProfile(user :HydratedDocument<IUser>){
 
    await this.userRepository.updateMany({
      filter: { $or: [{ friends: user._id }, { blockList: user._id }] },
      update: { $pull: { friends: user._id, blockList: user._id } },
   });

   //   نمسح الطلبات اللي بعتنها أو استقبنلها
   await this.friendRequestRepository.deleteMany({
      filter: { $or: [{ from: user._id }, { to: user._id }] },
   });
    const account = await this.userRepository.deleteOne({filter: {_id : user._id,force: true  } })
  if (account.deletedCount === 0) {
      throw new NotFoundException("inValid account")
    }
    await this.s3.deleteFolderByPrefix({prefix:`users/${user._id.toString()}`})

    return  account;
   }
 
}

export default new UserService()