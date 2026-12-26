import { GraphQLID, GraphQLNonNull, GraphQLString } from "graphql";


export const  profile = {
            search:{type :GraphQLString,description:"search key"},
   }

   
export const  userProfile = {
     userId: { type: new GraphQLNonNull(GraphQLID), description: "id of user" },
   }
 