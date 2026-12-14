import { Types } from "mongoose"
import z from "zod"


export const generalValidationFields=  {
    id:z.string().refine((value)=> {return Types.ObjectId.isValid(value)},"Invalid objectId"),
     username:z.string().min(2).max(30),
    email:z.email(),
    password:z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
    cPassword:z.string(),
    phone:z.string().regex(/^01[0125][0-9]{8}$/),
    age:z.number(),
    otp:z.string().regex(/^[0-9]{6}$/, "OTP must be 6 digits"),
    idToken: z.string() ,
    file:function(mimetype:string[]){
          return z.strictObject(
                {
                fieldname: z.string(),
                originalname: z.string(),
                encoding:z.string(),
                mimetype:  z.enum(mimetype),
                buffer:z.any().optional(),   
                path: z.string().optional(),
                size: z.number()
                }
        ).superRefine((args , ctx)=>{
            if (!args.buffer && !args.path) {
                ctx.addIssue({
                    code:"custom" ,
                    message:"Buffer id Required ❌" ,
                    path :['buffer']
                })
            }
        })
    }


}

export const paginationValidationSchema = {
    query:z.strictObject({
        page:z.coerce.number().optional(),
         size:z.coerce.number().optional(),
         search:z.string().optional()
    })
}

export type PaginateDto = z.infer<typeof paginationValidationSchema.query>