import { Router } from "express";
import type { Request , Response , NextFunction } from 'express'
 import { successResponse } from "../../common/response";
  // import { ILoginResponse } from "../auth/auth.entity";
 import userService from "./user.service";
import { authentication, authorizationation } from "../../middleware";
import { endPoint } from "./user.authorization";
import { StorageApproachEnum, TokenTypeEnum } from "../../common/enums";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
import { HydratedDocument } from "mongoose";
import { IUser } from "../../common/interfaces";
   
const userRouter = Router();
 
userRouter.get("/profile/:id",
  authentication(),
   authorizationation(endPoint.Profile),
  async (req: Request, res: Response) => {
    const data = await userService.profile(req.user!, req.params.id as unknown as string);
    return successResponse({ res, data });
  }
);

userRouter.patch('/profile-image' ,
   authentication(TokenTypeEnum.access),
   authorizationation(endPoint.Profile),
    cloudFileUpload({
        storageApproach :StorageApproachEnum.MEMORY ,
        validation:fileFieldValidation.image
    }).single("attachment") ,
    async(req:Request , res:Response , next:NextFunction)=>{
    console.log("FILE:", req.file);

    const data = await userService.profileImage(req.file as Express.Multer.File , req.user as HydratedDocument<IUser>);    return successResponse({res , data})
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
    authorizationation(endPoint.Profile),
     async(req:Request , res:Response , next:NextFunction)=>{
   const status =  await userService.logout(req.body ,req.user, req.decoded as {iat:number , jti:string , sub:string })
    
   return successResponse({res, status:status})
}
)

userRouter.delete("/",
    authentication(),
      async(req:Request , res:Response , next:NextFunction)=>{
   const  data =  await userService.deleteProfile(req.user)
    
   return successResponse({res,  data})
}
)



export default userRouter