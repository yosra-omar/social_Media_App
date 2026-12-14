import type { Request , Response , NextFunction } from 'express'
import { RoleEnum } from '../common/enums'
import { ForbiddenException, MapGraphqlError } from '../common/exception'
import { HydratedDocument } from 'mongoose'
import { IUser } from '../common/interfaces'
   


export const authorization = ( accessRole: RoleEnum[])=>{
    return async (req:Request , res:Response , next:NextFunction)=>{
        if (!accessRole.includes(req.user.role)) {
            throw new ForbiddenException("not authorization Account")
        }
        return next()
    }
} 


export const GQLAuthorization =async ( accessRole: RoleEnum[], user:HydratedDocument<IUser>):Promise<boolean>=>{
         if (!accessRole.includes(user.role)) {
            throw  MapGraphqlError(new ForbiddenException("not authorization Account"))
        }
        return true;
    }
