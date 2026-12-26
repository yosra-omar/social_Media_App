import { HydratedDocument, model, models, Schema, Types } from "mongoose";
 import { IChat, IFriendRequest } from "../../common/interfaces";

const friendRequestSchema = new Schema<IFriendRequest>({
     
    from:[ {type : Types.ObjectId ,ref:"User" ,required: true}],
     to:[ {type : Types.ObjectId ,ref:"User",required: true }],

    createdAt:{type : Date},
    updatedAt:{type : Date}
},{
   timestamps:true,
   strict:true,
   strictQuery:true
})
 
 friendRequestSchema.pre(["findOne", "find","countDocuments"], function(){
      const query = this.getQuery()
     if (query.paranoid === false) {
        this.setQuery({...query})
     }else{
         this.setQuery({...query , deletedAt:{$exists : false}})
     }
})

 friendRequestSchema.pre(["updateOne", "findOneAndUpdate"], function(){
     const update = this.getUpdate() as HydratedDocument<IChat>
    if(update.deletedAt){
        this.setUpdate({...update , $unset:{restoredAt : 1 }})
    }
    if(update.restoredAt){
        this.setUpdate({...update , $unset:{deletedAt:1 }})
        this.setUpdate({...this.getQuery , deletedAt:{$exists:true}})
    }
     const query = this.getQuery()
     if (query.paranoid === false) {
        this.setQuery({...query})
     }else{
         this.setQuery({ deletedAt:{$exists : false} ,...query })
     }
})
 

friendRequestSchema.pre(["deleteOne", "findOneAndDelete"], function(){
      const { force, ...query }  = this.getQuery()
     if (query.force === false) {
      this.setQuery(query);
     }else{
         this.setQuery({...query , deletedAt:{$exists :  true}})
     }
})


export const FriendRequestModel = models.FriendRequest || model<IFriendRequest>("FriendRequest", friendRequestSchema)
friendRequestSchema.index({ from: 1, to: 1 }, { unique: true });