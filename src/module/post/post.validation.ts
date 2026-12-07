 import z from "zod"
import { AvailabilityEnum } from "../../common/enums"
import { Types } from "mongoose"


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

