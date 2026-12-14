import { Router } from "express";
import type { Request , Response , NextFunction } from 'express'
 import { successResponse } from "../../common/response";
import { authentication, validation } from "../../middleware";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
import *as validators from "./comment.validation";
  import { CreateCommentParamsDto, CreateReplyOnCommentParamsDto, ReactCommentParamsDto, ReactCommentQueryDto } from "./comment.dto";
import { commentService } from "./comment.service";
import { IComment, IPaginate } from "../../common/interfaces";
import { PaginateDto } from "../../common/validation";
        
const  commentRouter = Router({mergeParams:true});
 
  
commentRouter.post("/",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments" , 2),
    validation(validators.createComment),
      async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  commentService.createComment(req.params as CreateCommentParamsDto,{...req.body , files:req.files}, req.user)
    
   return successResponse<IComment>({res,status:201 , data})
}
)

commentRouter.post("/:commentId/reply",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments" , 2),
    validation(validators.replyComment),
      async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  commentService.replyOnComment(req.params as CreateReplyOnCommentParamsDto,{...req.body , files:req.files}, req.user)
    
   return successResponse<IComment>({res,status:201 , data})
})

commentRouter.patch("/:commentId/react",
    authentication(),
    validation(validators.reactComment),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await   commentService.commentReact(req.params as  ReactCommentParamsDto ,req.query as unknown as  ReactCommentQueryDto ,req.user)
    
   return successResponse({res , data})
})

commentRouter.patch("/:commentId/react",
    authentication(),
    validation(validators.reactComment),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await   commentService.commentReact(req.params as  ReactCommentParamsDto ,req.query as unknown as  ReactCommentQueryDto ,req.user)
    
   return successResponse({res , data})
})

commentRouter.get("/:commentId/replies",
    authentication(),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  commentService.getCommentReplies(req.query as PaginateDto,req.params as CreateReplyOnCommentParamsDto, req.user)
    
   return successResponse<IPaginate<IComment>>({res,status:200 , data})
})

commentRouter.delete("/:commentId",
    authentication(),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  commentService.deleteComment(req.params as CreateReplyOnCommentParamsDto, req.user)
    
   return successResponse({res,status:200 , data})
   })

commentRouter.patch("/:commentId/restore",
    authentication(),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  commentService.restoreComment(req.params as CreateReplyOnCommentParamsDto, req.user)
    
   return successResponse({res,status:200 , data})
})


export default commentRouter