 import postService, { PostService } from "../post.service"
   import { IAuthUser } from "../../../common/types/express.type"
import { IPaginate, IPost } from "../../../common/interfaces"
import { GQLValidation } from "../../../middleware"
import { PaginateDto, paginationValidationSchema } from "../../../common/validation"
import { reactOnPostGQL } from "../post.validation"
import { reactOnPostArgsDto } from "../post.dto"


//controller GQL
export class PostResolver {
    private postService:PostService
     constructor(){
        this.postService = postService
     }

    postList = async(parent : unknown , args: PaginateDto, {user}:IAuthUser):Promise<{message:string , data:IPaginate<IPost>}>=>{
    
    await GQLValidation<PaginateDto>(paginationValidationSchema.query,args)
        const data = await this.postService.postList(args ,user)
        return {message:"Done" , data}
    }

     reactOnPost = async(parent : unknown , {postId,react}: reactOnPostArgsDto, {user}:IAuthUser)=>{
    
    await GQLValidation<reactOnPostArgsDto>(reactOnPostGQL,{postId,react})
        const data:IPost = await this.postService.postReact( {postId},{react} ,user)
        return {message:"Done" , data}
    }
}

export const postResolver = new PostResolver()