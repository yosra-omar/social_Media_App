// import { Router } from "express";
// import type { Request , Response , NextFunction } from 'express'
//  import { successResponse } from "../../common/response";
// import { authentication, validation } from "../../middleware";
// import { cloudFileUpload, fileFieldValidation } from "../../common/utils/multer";
// import *as validators from "./post.validation";
// import postService from "./post.service";
// import { PaginateDto, paginationValidationSchema } from "../../common/validation";
       
// const postRouter = Router();
 
  
// postRouter.post("/create",
//     authentication(),
//     cloudFileUpload({validation:fileFieldValidation.image}).array("attachments" , 2),
//     validation(validators.createPost),
//       async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
//    const data =  await  postService.createPost({...req.body , files:req.files}, req.user)
    
//    return successResponse({res,status:201 , data})
// }
// )

// postRouter.get("/",
//     authentication(),
//     validation(paginationValidationSchema),
//        async(req:Request , res:Response , next:NextFunction):Promise<Response>=>{
//   // const data =  await  postService.postList(req.query as PaginateDto ,req.user)
    
//    return successResponse({res})
// }
// )

// // postRouter.delete("/",
// //     authentication(),
// //       async(req:Request , res:Response , next:NextFunction)=>{
// //    const  data =  await userService.deleteProfile(req.user)
    
// //    return successResponse({res,  data})
// // }
// // )



// export default postRouter