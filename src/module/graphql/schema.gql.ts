import { GraphQLObjectType, GraphQLSchema } from "graphql"
import { userGQLSchema } from "../user";
import {  postGQLSchema } from "../post";
 

    const query = new GraphQLObjectType({
        name:"RootQuery",
        description:"optional text to enhance query",
        fields:{
           ...userGQLSchema.registerQuery(),
           ...postGQLSchema.registerQuery()
        }
      });

    const  mutation = new GraphQLObjectType({
        name:"RootMutationQuery",
        description:"optional text to enhance query",
        fields:{
          ...userGQLSchema.registerMutation(),
          ...postGQLSchema.registerMutation()
        }
      })

export const schema = new GraphQLSchema({query , mutation })
