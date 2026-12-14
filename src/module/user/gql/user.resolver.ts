 import userService, { UserService } from "../user.service"
 import { IAuthUser } from "../../../common/types/express.type"
import { IUser } from "../../../common/interfaces"
import { GQLAuthorization, GQLValidation } from "../../../middleware"
import { endPoint } from "../user.authorization"
import { profileGql } from "../user.validation"



export class UserResolver {
    private userService:UserService
     constructor(){
        this.userService = userService
     }

     profile = async (parent : unknown , args: {search?:string}, {user}:IAuthUser):Promise< {message:string , data:IUser}>=>{
        //  const token = context.req.headers.authorization?.split(" ")[1];
        // const {user} = await this.tokenService.decodeToken(token ,TokenTypeEnum.access)
        await GQLAuthorization(endPoint.Profile, user)
        await GQLValidation<{search?:string}>(profileGql,args)
       const data = await this.userService.profile( user)
            return { message :"hello world" , data}
     }
}

export const userResolver = new UserResolver()