 import userService, { UserService } from "../user.service"
 import { IAuthUser } from "../../../common/types/express.type"
import { IChat, IUser } from "../../../common/interfaces"
import { GQLAuthorization, GQLValidation } from "../../../middleware"
import { endPoint } from "../user.authorization"
import { profileGql, userProfileGql } from "../user.validation"
import { HydratedDocument } from "mongoose"


//controller GQL
export class UserResolver {
    private userService:UserService
     constructor(){
        this.userService = userService
     }

     profile = async (parent : unknown , args: {search?:string}, {user}:IAuthUser):Promise<{ data:{user:IUser, groups:HydratedDocument<IChat>[]}}>=>{
        //  const token = context.req.headers.authorization?.split(" ")[1];
        // const {user} = await this.tokenService.decodeToken(token ,TokenTypeEnum.access)
        await GQLAuthorization(endPoint.Profile, user)
        await GQLValidation<{search?:string}>(profileGql,args)
       const data = await this.userService.profile( user)
            return { data}
     }

      userProfile = async (parent : unknown , args: { userId:string}, {user}:IAuthUser):Promise<{message: string,data:Partial<IUser>}>=>{
         await GQLValidation<{userId:string}>(userProfileGql,args)
       const data = await this.userService.anotherProfile( args.userId,user)
            return {message: "Done", data}
     }

      BlockedUsers = async (parent : unknown,  args: unknown, {user}:IAuthUser):Promise<{message: string,data:Partial<IUser>[]}>=>{
        const data = await this.userService.BlockedUsers(user)
            return {message: "Done", data}
     }

}

export const userResolver = new UserResolver()