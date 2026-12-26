import { GraphQLEnumType, GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { GenderEnum, ProviderEnum, RoleEnum } from "../../../common/enums";

export const GenderGQLEnumType=new GraphQLEnumType({
    name:"GenderGQLEnumType",
    values:{
      Male:{value :GenderEnum.MALE},
      Female:{value :GenderEnum.FEMALE}
   }
})

export const  ProviderGQLEnumType=new GraphQLEnumType({
    name:"ProviderGQLEnumType",
    values:{
       Google:{value : ProviderEnum.GOOGLE},
      System:{value : ProviderEnum.SYSTEM}
    }
})

export const  RoleGQLEnumType=new GraphQLEnumType({
    name:"RoleGQLEnumType",
    values:{
      Admin:{value : RoleEnum.ADMIN},
      User:{value : RoleEnum.USER}
    }
})

export const OneUserType:GraphQLObjectType = new GraphQLObjectType({
            name:"OneUserType",
            fields:()=> ({
                
                 _id: {type: new GraphQLNonNull(GraphQLID)},
                  firstName : {type : new GraphQLNonNull(GraphQLString)} ,
                  lastName : {type : new GraphQLNonNull(GraphQLString)} ,
                  slug : {type : new GraphQLNonNull(GraphQLString)} ,
                  username:{type : GraphQLString} ,
                  email: {type : new GraphQLNonNull(GraphQLString)} ,
                  password: {type : GraphQLString} ,
                 phone : {type : GraphQLString} ,
                  bio: {type : GraphQLString} ,

                 profileImage: {type : GraphQLString}  ,
                profileCoverImages: {type : new GraphQLList(GraphQLString)},

                  gender :  {type : GenderGQLEnumType},
                  role : {type :  RoleGQLEnumType} ,
                  provider:{type : ProviderGQLEnumType} ,
                 
                  DOB: {type: GraphQLString} ,
                  createdAt: {type: new GraphQLNonNull(GraphQLString)},
                  updatedAt: {type: GraphQLString},
                  deletedAt: {type: GraphQLString} ,
                  restoredAt:{type: GraphQLString},
                  
                  changeCredentialTime:{type: GraphQLString} ,
                  confirmEmail: {type: GraphQLString} ,
                  friends:{type: new GraphQLList(OneUserType)},

            
            }),
       })

export const antherOneUserType:GraphQLObjectType = new GraphQLObjectType({
            name:"antherOneUserType",
            fields:()=> ({
                
                 _id: {type: new GraphQLNonNull(GraphQLID)},
                  firstName : {type : new GraphQLNonNull(GraphQLString)} ,
                  lastName : {type : new GraphQLNonNull(GraphQLString)} ,
                  slug : {type : new GraphQLNonNull(GraphQLString)} ,
                  username:{type : GraphQLString} ,
                  bio: {type : GraphQLString} ,

                 profileImage: {type : GraphQLString}  ,
              
             }),
       })
       
  export const  profile = new GraphQLNonNull(new GraphQLObjectType({
     name:"ProfileResponse",
     description:"get profile with GQL",
     fields:{
        message:{type : GraphQLString},
        data:{ type:OneUserType}
      }
    })
 )


 export const  userProfile = new GraphQLNonNull(new GraphQLObjectType({
     name:"antherUserProfileResponse",
     description:"get anther profile with GQL",
     fields:{
        message:{type : GraphQLString},
        data:{ type:antherOneUserType}
      }
    })
 )

  export const  BlockedUsers = new GraphQLNonNull(new GraphQLObjectType({
     name:"BlockedUsersResponse",
     description:"get BlockedUsers with GQL",
     fields:{
         message: { type: GraphQLString },
      data: { type: new GraphQLList(new GraphQLNonNull(antherOneUserType)) },
    },
    })
 )