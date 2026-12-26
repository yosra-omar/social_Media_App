import { Router } from "express";
import type { Request , Response , NextFunction } from 'express'
import { authentication } from "../../middleware";
import { successResponse } from "../../common/response";
import { chatService } from "./chat.service";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
  


const chatRouter = Router({mergeParams:true});


chatRouter.get("/",
    authentication(),
     async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
        const chat = await chatService.getChat(req.params.userId as string,req.query as { page?: string; size?: string } , req.user)
        return successResponse({res,data:{chat}})
     }
    
)

chatRouter.post("/group",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).single("attachment"),
     async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
      console.log(req.body);
      
        const chat = await chatService.createGroup(req.body , req.user, req.file as Express.Multer.File)
        return successResponse({res,data:{chat}})
     }
)

chatRouter.get("/group/:groupId",
    authentication(),
     async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
        const chat = await chatService.getGroupChat(req.params.groupId as string,req.query as { page?: string; size?: string } , req.user)
        return successResponse({res,data:{chat}})
     }
    
)
export default chatRouter