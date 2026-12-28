 import z from "zod"
  import { generalValidationFields } from "../../common/validation"
import { ReactionEnum } from "../../common/enums"
 

export const createComment ={
     params:z.strictObject({
        postId:generalValidationFields.id
    }),
    body:z.strictObject({
         content: z.string().optional(),
          files: z.array(z.any()).optional(),
         tags: z.array(generalValidationFields.id).optional(),
      }).superRefine(( data,ctx)=>{
        if(!data.files?.length && !data.content){
            ctx.addIssue({
                path:["content"],
                message:"content is required",
                code:"custom"
            })
        }

        if (data.tags?.length) {
            const uniqueTags = [...new Set(data.tags)]
            if (uniqueTags.length != data.tags?.length ) {
                ctx.addIssue({
                    code:"custom",
                    path:["tags"],
                    message:"Duplicated tags"
                })
            }
        }
    })
    
  
}

export const replyComment ={
     params:z.strictObject({
        postId:generalValidationFields.id,
        commentId:generalValidationFields.id
    }),
    body: createComment.body
    
}


export const reactComment= {
    params:z.strictObject({
         postId:generalValidationFields.id,
         commentId:generalValidationFields.id
    }),

    query:z.strictObject({
        react:z.enum(ReactionEnum).optional()
    })
}