import { HydratedDocument, model, models, Schema, Types } from "mongoose";
import { AvailabilityEnum } from "../../common/enums";
import { IPost, IUser } from "../../common/interfaces";
  
const  postSchema = new Schema<IPost>({
    folderId : {type : String , required: true } ,
     content : {type : String , required:  function(this){
        return !this.attachments?.length
     } } ,
     attachments:{type:[String]   },
     availability:{type : String, enum: AvailabilityEnum , default:AvailabilityEnum.PUBLIC},

    likes:[ {type : Types.ObjectId ,ref:"User" }],
    tags:[ {type : Types.ObjectId ,ref:"User" }],

    createdBy:{type : Types.ObjectId ,ref:"User" , required:true },
    updatedBy:{type : Types.ObjectId ,ref:"User" },

    deletedAt:{type : Date},
    restoredAt:{type : Date}
},{
   timestamps:true,
   toObject:{virtuals:true},
   toJSON:{virtuals:true},
   strict:true,
   strictQuery:true
})
 

 postSchema.pre(["findOne", "find","countDocuments"], function(){
      const query = this.getQuery()
     if (query.paranoid === false) {
        this.setQuery({...query})
     }else{
         this.setQuery({...query , deletedAt:{$exists : false}})
     }
})

 postSchema.pre(["updateOne", "findOneAndUpdate"], function(){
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
 

postSchema.pre(["deleteOne", "findOneAndDelete"], function(){
      const { force, ...query }  = this.getQuery()
     if (query.force === false) {
      this.setQuery(query);
     }else{
         this.setQuery({...query , deletedAt:{$exists :  true}})
     }
})

 

export const PostModel = models.Post || model<IPost>("Post", postSchema)