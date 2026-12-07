import { HydratedDocument } from "mongoose";
import { redisService, RedisService, s3Service, S3Service, TokenService } from "../../common/service";
 import { IUser } from "../../common/interfaces";
import { LogoutEnum, RoleEnum, StorageApproachEnum, UploadApproachEnum } from "../../common/enums";
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from "../../config/config.service";
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from "../../common/exception";
import { UserRepository } from "../../DB/repository";
 
 
export class  UserService {
    private readonly  tokenService :  TokenService
    private readonly redis :RedisService
    private readonly userRepository  :  UserRepository
    private readonly  s3 : S3Service
     constructor(){
         this.tokenService = new  TokenService()
        this.userRepository = new UserRepository() 
       this.redis =redisService
        this.s3 = s3Service
     }

    public async profile(user: HydratedDocument<IUser>, id: string) {
  if (user._id.toString() !== id && user.role !== RoleEnum.ADMIN) {
    throw new ForbiddenException("You are not allowed to view this profile");
  }
  const account = await this.userRepository.findOne({ filter: { _id: id } });
  if (!account) throw new NotFoundException("User not found");
  return account;
}
   
      async profileImage(file: Express.Multer.File, user: HydratedDocument<IUser>) {
         if (!file) {
            throw new BadRequestException("Profile image is required");
         }
    const {Key}= await this.s3.uploadLargeAsset({
        file,
        path: `Users/${user._id.toString()}/profile`,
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
    //     path: `Users/${user._id.toString()}/profile`,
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
       await this.tokenService.createLoginCredentials(user , issuer)

        return {user  , issuer};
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

  async deleteProfile(user :HydratedDocument<IUser>){
   console.log("deleting user id:", user._id);

    const account = await this.userRepository.deleteOne({filter: {_id : user._id,force: true  } })
  if (account.deletedCount === 0) {
      throw new NotFoundException("inValid account")
    }
    await this.s3.deleteFolderByPrefix({prefix:`Users/${user._id.toString()}`})

    return  account;
   }
 
}

export default new UserService()