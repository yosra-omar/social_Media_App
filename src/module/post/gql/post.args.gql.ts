import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLNonNull } from "graphql";
import { ReactionEnum } from "../../../common/enums";

export const ReactGQLEnumType=new GraphQLEnumType({
    name:"ReactGQLEnumType",
    values: Object.fromEntries(
        Object.values(ReactionEnum).map((reaction) => [reaction, { value: reaction }])
  ),
})

export const postList = {
    page: {type: GraphQLInt},
    size: {type: GraphQLInt},
    search: {type: GraphQLInt}
}


export const reactOnPost={
    postId:{type: new GraphQLNonNull(GraphQLID)},
    react:{type : ReactGQLEnumType}
}