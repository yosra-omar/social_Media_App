 import z from "zod"
import { AvailabilityEnum, ReactionEnum } from "../../common/enums"
import { Types } from "mongoose"
import { generalValidationFields, paginationValidationSchema } from "../../common/validation"
import { fileFieldValidation } from "../../common/utils/multer"


export const createPost ={
    body:z.strictObject({
         content: z.string().optional(),
          files: z.array(z.any()).optional(),
         tags: z.array(z.string()).optional(),
         availability: z.nativeEnum(AvailabilityEnum).default(AvailabilityEnum.PUBLIC) 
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

            for (const  tag of  data.tags) {
                if (!Types.ObjectId.isValid(tag)) {
                ctx.addIssue({
                    code:"custom",
                    path:["tags"],
                    message:`inValid tags objectId ${tag}`
                })
                }
            }
        }
    })
    
  
}


export const reactPost= {
    params:z.strictObject({
        postId:generalValidationFields.id
    }),

    query:z.strictObject({
     react: z.enum([...Object.values(ReactionEnum), "none"]).optional(),
    })
}
export const PostIdParams= {
    params:z.strictObject({
        postId:generalValidationFields.id
    })
}

export const getPostReacts = {
   params: PostIdParams.params,
   query: paginationValidationSchema.query,
}


export const updatePost ={
     params:z.strictObject({
        postId:generalValidationFields.id
    }),
    body:z.strictObject({
         content: z.string().optional(),
         removeFiles: z.array(z.string()).optional(),
         removeTags: z.array(z.string()).optional(),
          files: z.array(generalValidationFields.file(fileFieldValidation.image)).optional(),
         tags: z.array(generalValidationFields.id).optional(),
         availability: z.nativeEnum(AvailabilityEnum).default(AvailabilityEnum.PUBLIC) 
     }).superRefine(( data,ctx)=>{
        if(!Object.values(data)?.length){
            ctx.addIssue({
                 message:"insert data to update",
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


export const reactOnPostGQL= z.strictObject({
        postId:generalValidationFields.id,
        react: z.enum([...Object.values(ReactionEnum), "none"]).optional(),
    }) 

