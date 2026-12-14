import { HydratedDocument, model, models, Schema, Types } from "mongoose";
 import { IComment, IUser } from "../../common/interfaces";
import { ReactionEnum } from "../../common/enums";
  
const  commentSchema = new Schema<IComment>({
      content : {type : String , required:  function(this){
        return !this.attachments?.length
     } } ,
     attachments:{type:[String]   },
 
    reactions: {  type:[
        {
        _id:false,
           userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
          type: { type: String, enum: Object.values(ReactionEnum), required: true },
        }         
    ]},
    tags:[ {type : Types.ObjectId ,ref:"User" }],

    postId:{type : Types.ObjectId ,ref:"Post" , required:true},
    commentId:{type : Types.ObjectId ,ref:"Comment" , required: false},

    createdBy:{type : Types.ObjectId ,ref:"User" , required:true },
    updatedBy:{type : Types.ObjectId ,ref:"User" },

    deletedAt:{type : Date},
    restoredAt:{type : Date},
},{
   timestamps:true,
   toObject:{virtuals:true},
   toJSON:{virtuals:true},
   strict:true,
   strictQuery:true
})
 
commentSchema.virtual("reply",{
    localField:"_id",
    foreignField:"commentId",
    ref:"Comment",
     justOne:true
})

commentSchema.pre(["findOne", "find","countDocuments"], function(){
      const query = this.getQuery()
     if (query.paranoid === false) {
        this.setQuery({...query})
     }else{
         this.setQuery({...query , deletedAt:{$exists : false}})
     }
})

commentSchema.pre(["updateOne", "findOneAndUpdate"], function(){
     const update = this.getUpdate() as HydratedDocument<IUser>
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
 

commentSchema.pre(["deleteOne", "findOneAndDelete"], function(){
      const { force, ...query }  = this.getQuery()
     if (query.force === false) {
      this.setQuery(query);
     }else{
         this.setQuery({...query , deletedAt:{$exists :  true}})
     }
})

 

export const CommentModel = models.Comment || model<IComment>("Comment", commentSchema)
CommentModel.syncIndexes()