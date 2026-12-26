import { GraphQLObjectType, GraphQLString } from "graphql"
import * as userGQLTypes from "./user.types.gql"
import * as userGQLArgs from "./user.args.gql"
import { userResolver, UserResolver } from "./user.resolver"
 

export class UserGQLSchema {
   private userResolver : UserResolver
    constructor(){
        this.userResolver = userResolver
    }
    registerQuery(){
      return {
            profile:{
             type: userGQLTypes.profile,
             args: userGQLArgs.profile,
             resolve:this.userResolver.profile
         },
         userProfile:{
          type:userGQLTypes.userProfile,
          args:userGQLArgs.userProfile,
          resolve:this.userResolver.userProfile
         },
         BlockedUsers:{
          type:userGQLTypes.BlockedUsers,
           resolve:this.userResolver.BlockedUsers           
         }
      }
    }


    registerMutation(){
        return {
           sayHi:{
            type:new GraphQLObjectType({
              name:"SayHiMutationResponse",
              description:"test welcome",
              fields:{message:{type : GraphQLString}}
            }),
            resolve:():{message:string}=>{
            return  {message:"welcome to GQL"}
            }
          }
        }
    }
}

export const userGQLSchema = new UserGQLSchema()