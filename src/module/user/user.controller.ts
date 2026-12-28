import { Router } from "express";
import type { Request , Response , NextFunction } from 'express'
 import { successResponse } from "../../common/response";
  // import { ILoginResponse } from "../auth/auth.entity";
 import userService from "./user.service";
import { authentication, authorization, validation } from "../../middleware";
import { endPoint } from "./user.authorization";
import { StorageApproachEnum, TokenTypeEnum } from "../../common/enums";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces";
import { chatRouter } from "../chat";
import  * as validators from "./user.validation";
import { targetIdUserSchemaDto } from "./user.dto";
    
const userRouter = Router();
 userRouter.use("/:userId/chat", chatRouter)

userRouter.get("/",
  authentication(),
   authorization(endPoint.Profile),
  async (req: Request, res: Response) => {
    const data = await userService.profile(req.user);
    return successResponse({ res, data });
  }
);

userRouter.patch('/profile-image' ,
   authentication(TokenTypeEnum.access),
   authorization(endPoint.Profile),
    cloudFileUpload({
        storageApproach :StorageApproachEnum.MEMORY ,
        validation:fileFieldValidation.image
    }).single("attachment") ,
    async(req:Request , res:Response , next:NextFunction)=>{
 
    const data = await userService.profileImage(req.file as Express.Multer.File , req.user as HydratedDocument<IUser>);
        return successResponse({res , data})
})

 userRouter.patch("/profile-image-with-presigned",
    authentication(),
 async(req:Request , res:Response , next:NextFunction)=>{
      const credentials = await userService.profileImageWithPreSignedLink( req.body ,req.user);
    successResponse({res ,data: credentials})
 })

 userRouter.patch("/profile-cover-image",
    authentication(),
    cloudFileUpload({
         validation: fileFieldValidation.image,
         storageApproach:StorageApproachEnum.DISK
    }).array("attachments" , 2),
 async(req:Request , res:Response , next:NextFunction)=>{
 
      const credentials = await userService.profileCoverImage( req.files as Express.Multer.File[] ,req.user);
    successResponse({res ,data: credentials})
 })

  

  userRouter.post("/rotate-token",
    authentication(TokenTypeEnum.refresh),
     async(req:Request , res:Response , next:NextFunction)=>{
const credentials = await userService.rotateToken(
    req.user,
    req.decoded as {iat:number , jti:string , sub:string },
    `${req.protocol}://${req.get("host")}`
);
    successResponse({res ,data: credentials})
 })

userRouter.post("/logout",
    authentication(),
    authorization(endPoint.Profile),
     async(req:Request , res:Response , next:NextFunction)=>{
   const status =  await userService.logout(req.body.flag ,req.user, req.decoded as {iat:number , jti:string , sub:string })
    
   return successResponse({res, status:status})
}
)

 userRouter.post("/:targetId/friend-request",
    authentication(),
   validation(validators.targetIdUserSchema),
     async(req:Request , res:Response , next:NextFunction)=>{ 
    const data = await userService.sendFriendRequest( req.params as targetIdUserSchemaDto, req.user as HydratedDocument<IUser>);
        return successResponse({res , data})
 })

 userRouter.delete("/:targetId/friend-request-cancel",
    authentication(),
   validation(validators.targetIdUserSchema),
     async(req:Request , res:Response , next:NextFunction)=>{ 
    const data = await userService.friendRequestCancel( req.params as targetIdUserSchemaDto, req.user as HydratedDocument<IUser>);
        return successResponse({res , data})
 })

  userRouter.patch("/:targetId/friend-request/accept",
    authentication(),
   validation(validators.targetIdUserSchema),
     async(req:Request , res:Response , next:NextFunction)=>{ 
    const data = await userService.acceptRequest( req.params as targetIdUserSchemaDto, req.user as HydratedDocument<IUser>);
        return successResponse({res , data})
 })

   userRouter.patch("/:targetId/friend-request/reject",
    authentication(),
   validation(validators.targetIdUserSchema),
     async(req:Request , res:Response , next:NextFunction)=>{ 
    const data = await userService.rejectRequest( req.params as targetIdUserSchemaDto, req.user as HydratedDocument<IUser>);
        return successResponse({res , data})
 })

  userRouter.post("/:targetId/block",
    authentication(),
   validation(validators.targetIdUserSchema),
     async(req:Request , res:Response , next:NextFunction)=>{ 
    const data = await userService.blockUser( req.params as targetIdUserSchemaDto, req.user as HydratedDocument<IUser>);
        return successResponse({res , data})
 })

 userRouter.delete("/:targetId/unblock",
   authentication(),
    validation(validators.targetIdUserSchema),
   async (req: Request, res: Response) => {
      const data = await userService.unBlockUser(req.params as targetIdUserSchemaDto, req.user as HydratedDocument<IUser>);
      return successResponse({ res, data });
   }
);


userRouter.delete("/",
    authentication(),
      async(req:Request , res:Response , next:NextFunction)=>{
   const  data =  await userService.deleteProfile(req.user)
    
   return successResponse({res,  data})
}
)



export default userRouter