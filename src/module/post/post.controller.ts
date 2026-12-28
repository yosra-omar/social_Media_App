import { Router } from "express";
import type { Request , Response , NextFunction } from 'express'
 import { successResponse } from "../../common/response";
import { authentication, validation } from "../../middleware";
import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
import *as validators from "./post.validation";
import postService from "./post.service";
import { PaginateDto, paginationValidationSchema } from "../../common/validation";
import { getPostReactsParamsDto, PostIdParamsDto, ReactPostParamsDto, ReactPostQueryDto, UpdatePostBodyDto, UpdatePostParamsDto } from "./post.dto";
import { commentRouter } from "../comment";
       
const postRouter = Router();
postRouter.use("/:postId/comment" , commentRouter)
  
postRouter.get("/:postId",
    authentication(),
    validation(validators.PostIdParams),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.post(req.params as PostIdParamsDto,req.user )
    
   return successResponse({res , data})
}
)

postRouter.post("/create",
    authentication(),
    cloudFileUpload({validation:fileFieldValidation.image}).array("attachments" , 2),
    validation(validators.createPost),
      async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.createPost({...req.body , files:req.files}, req.user)
    
   return successResponse({res,status:201 , data})
}
)

postRouter.get("/",
    authentication(),
    validation(paginationValidationSchema),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.postList(req.query as PaginateDto ,req.user)
    
   return successResponse({res , data})
}
)

postRouter.patch("/:postId",
    authentication(),
   cloudFileUpload({validation:fileFieldValidation.image}).array("attachments" , 2),
    validation(validators.updatePost),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.updatePost(req.params as UpdatePostParamsDto ,{ ...req.body, files: req.files } as UpdatePostBodyDto,req.user)
    
   return successResponse({res , data})
}
)

postRouter.patch("/:postId/react",
    authentication(),
    validation(validators.reactPost),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.postReact(req.params as ReactPostParamsDto ,req.query as unknown as ReactPostQueryDto ,req.user)
    
   return successResponse({res , data})
})

postRouter.get("/:postId/reacts",
    authentication(),
    validation(validators.getPostReacts ),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.GetPostReact(req.params as getPostReactsParamsDto ,req.query as PaginateDto ,req.user)
    
   return successResponse({res , data})
})

postRouter.delete("/:postId",
    authentication(),
    validation(validators.PostIdParams),
       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
   const data =  await  postService.deletePost(req.params as PostIdParamsDto ,req.user)
    
   return successResponse({res , data})
})

export default postRouter