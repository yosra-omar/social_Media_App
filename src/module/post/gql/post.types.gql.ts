import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { OneUserType } from "../../user/gql/user.types.gql";
import { AvailabilityEnum } from "../../../common/enums";
import { ReactGQLEnumType } from "./post.args.gql";

export const AvailabilityGQLEnumType = new GraphQLEnumType({
    name:"AvailabilityGQLEnumType",
    values:{
       Public :{value:AvailabilityEnum.PUBLIC},
       Only_me :{value:AvailabilityEnum.ONLY_ME},
       Friends :{value:AvailabilityEnum.FRIENDS},
    }
})
export const OneReactionType = new GraphQLObjectType({
  name: "OneReactionType",
  fields: {
    userId: { type: OneUserType },
     react:{type: ReactGQLEnumType,
      resolve: (parent) => parent.type,
    },
  },
});

export const OnePostType = new GraphQLObjectType({
    name:"OnePostType",
    fields:{
        _id: {type: new GraphQLNonNull(GraphQLID)},
        folderId: {type: new GraphQLNonNull(GraphQLString)} ,
        content: {type:GraphQLString} ,
        attachments : {type:new GraphQLList(GraphQLString)} ,
        
        reactions: {type : new GraphQLList(OneReactionType)} ,
        tags: {type : new GraphQLList(OneUserType)} ,
        
        createdBy : {type: new GraphQLNonNull(OneUserType)},
        updatedBy :{type: new GraphQLNonNull(OneUserType)},
        
         createdAt: {type: new GraphQLNonNull(GraphQLString)},
          updatedAt: {type: GraphQLString},
        deletedAt: {type: GraphQLString} ,
        restoredAt:{type: GraphQLString},

        availability: {type :AvailabilityGQLEnumType} ,
    }
})
export const postList = new GraphQLNonNull(new GraphQLObjectType({
    name:"postListResponse",
    description:"get post with Gql",
    fields:{
       message:{type : GraphQLString},
       data:{type :new GraphQLObjectType({
         name:"PostPaginateResponse",
         fields:{
            docs:{type : new GraphQLList(OnePostType)},
             currentPage: {type: GraphQLInt},
            pageSize : {type: GraphQLInt},
            pages: {type: GraphQLInt} 
         }
       })}
    }
}))

export const reactOnPost = new GraphQLObjectType({
    name:"reactOnPostResponse",
    fields:{
        message:{type : GraphQLString},
        data:{type:OnePostType}
    }
})