import { QueryFilter } from "mongoose";
import { IChat} from "../../common/interfaces";
import { ChatModel } from "../model";
 import { DataBaseRepository } from "./base.repository";
import { ProjectionType } from "mongoose";
import { QueryOptions } from "mongoose";
import { HydratedDocument } from "mongoose";
import { FlattenMaps } from "mongoose";
import { PopulateOptions } from "mongoose";


export class ChatRepository extends DataBaseRepository<IChat> {
    constructor(){
        super(ChatModel)
    }

       async findOneChat ({
           filter , 
           projection,
           options,
           page,
           size
        }:{
           filter?: QueryFilter<IChat>,
           projection?: ProjectionType<IChat> | null | undefined,
           options?: QueryOptions<IChat>  & {lean? :false}| null | undefined,
            page?:string  |undefined ,
           size?:string  |undefined ,
        }):Promise<HydratedDocument<IChat>|null >
    
         async findOneChat ({
           filter , 
           projection,
           options,
           page,
           size
        }:{
           filter?: QueryFilter<IChat>,
           projection?: ProjectionType<IChat> | null | undefined,
           options?: QueryOptions<IChat> &{lean?:true} | null | undefined,
           page?:string  |undefined ,
           size?:string  |undefined ,
        }):Promise< null | FlattenMaps<IChat>> 
    
    
        async findOneChat ({
           filter , 
           projection,
           options,
           page="1",
           size="5"
        }:{
           filter?: QueryFilter<IChat>,
           projection?: ProjectionType<IChat> | null | undefined,
           options?: QueryOptions<IChat> | null | undefined,
           page?:string |number |undefined ,
           size?:string |number |undefined ,
        }):Promise<any>{
            const pageNum = Math.max(1, Number(page) || 1);
             const sizeNum = Math.max(1, Number(size) || 5);
             const doc = this.model.findOne(filter ,{
                 ...(projection as object),
                messages:{$slice:[-(pageNum*sizeNum),sizeNum]}
             })
              if(options?.lean) doc.lean(options.lean)
             if(options?.populate) doc.populate(options.populate as PopulateOptions[])
             return await doc.exec()  
        }
}

