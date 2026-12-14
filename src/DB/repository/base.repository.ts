import { AnyKeys, DeleteResult, FlattenMaps, PopulateOptions, ProjectionType, QueryOptions, Types, UpdateQuery, UpdateWithAggregationPipeline, UpdateWriteOpResult } from "mongoose";
import { CreateOptions, HydratedDocument, Model, QueryFilter } from "mongoose";
import { IPaginate, IUser } from "../../common/interfaces";
  import { UpdateOptions } from "mongodb";
import { ReturnsNewDoc } from "mongoose";


export class DataBaseRepository<IRowDoc> {

    constructor( protected model:Model<IRowDoc>){}

    async create ({
        data,
     }:{
        data:Partial<IRowDoc>,
     }): Promise<HydratedDocument<IRowDoc>> 

    async create({
        data,
        options,
    }:{
        data:Partial<IRowDoc>[],
        options?:CreateOptions | undefined
    }): Promise<HydratedDocument<IRowDoc>[]> 

    async create ({
        data,
        options,
    }:{
        data:Partial<IRowDoc>[] | Partial<IRowDoc> ,
        options?:CreateOptions | undefined
    }): Promise<HydratedDocument<IRowDoc>[] | HydratedDocument<IRowDoc>>{
        return await this.model.create(data as any, options)
    }

     async createOne ({ 
        data,
        options,
    }:{
        data:Partial<IRowDoc>,
        options?:CreateOptions | undefined
    }): Promise<HydratedDocument<IRowDoc>>{
        const [doc] = await this.create({data :[data], options})
        return doc as HydratedDocument<IRowDoc>
    }

     async insertMany ({
        data,
        }: {
        data: AnyKeys<IRowDoc>[];
        }): Promise<HydratedDocument<IRowDoc>[] > {
        return await this.model.insertMany(data as  any ) as HydratedDocument<IRowDoc>[]
    }

    //finders

     async findOne ({
       filter , 
       projection,
       options
    }:{
       filter?: QueryFilter<IRowDoc>,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc>  & {lean? :false}| null | undefined
    }):Promise<HydratedDocument<IRowDoc>|null >

     async findOne ({
       filter , 
       projection,
       options
    }:{
       filter?: QueryFilter<IRowDoc>,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc> &{lean?:true} | null | undefined
    }):Promise< null | FlattenMaps<IRowDoc>> 


    async findOne ({
       filter , 
       projection,
       options
    }:{
       filter?: QueryFilter<IRowDoc>,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc> | null | undefined
    }):Promise<any>{
         const doc = this.model.findOne(filter , projection)
         doc.select("+password");
         if(options?.lean) doc.lean(options.lean)
         if(options?.populate) doc.populate(options.populate as PopulateOptions[])
         return await doc.exec()  
    }

     async find ({
       filter , 
       projection,
       options
    }:{
       filter?: QueryFilter<IRowDoc>,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc> | null | undefined
    }):Promise<HydratedDocument<IRowDoc>[]>{
         const doc = this.model.find(filter , projection)
         if(options?.lean) doc.lean(options.lean)
         if(options?.skip) doc.skip(options.skip)
         if(options?.limit) doc.limit(options.limit)
         if(options?.populate) doc.populate(options.populate as PopulateOptions[])
         return await doc.exec()  
    }

    async paginate({
        filter = {},
        options = {},
        projection,
        page = undefined,
        size = 5
    }: {
        filter?:QueryFilter<IRowDoc>,
        options?: QueryOptions<IRowDoc> & {skip?:number , limit?:number },
        projection?:ProjectionType<IRowDoc> | null | undefined,
        page?: number| string  |  undefined ,
        size?: number| string  |  undefined,
    }):Promise<IPaginate<IRowDoc>> {

        let count: number = -1
        if (Number(page) > 0 ) {
            page = parseInt(page as string)
            size = parseInt(size as string)
            options.skip = (page -1 ) * size
            options.limit =  size
            count = await this.model.countDocuments(filter)
        }

        const docs = await this.find({projection , filter: filter || {} , options });

        return {
        docs,
        ...(Number(page) > 0 ?{ currentPage : page , 
            size ,
            pages :Math.ceil(count/parseInt(size as string))
        } :{})
        }
    }


      async findById({
        _id , 
       projection,
       options
    }:{
        _id?: Types.ObjectId,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc>  & {lean :false}| null | undefined
    }):Promise<HydratedDocument<IUser>|null >

     async findById({
        _id , 
       projection,
       options
    }:{
        _id?: Types.ObjectId,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc> &{lean:true} | null | undefined
    }):Promise< null | FlattenMaps<IUser>> 


    async findById({
        _id , 
       projection,
       options
    }:{
        _id?: Types.ObjectId,
       projection?: ProjectionType<IRowDoc> | null | undefined,
       options?: QueryOptions<IRowDoc> | null | undefined
    }):Promise< any>{
         const doc = this.model.findById(_id , projection)
         if(options?.lean) doc.lean(options.lean)
         if(options?.populate) doc.populate(options.populate as PopulateOptions[])
         return await doc.exec()  
    }

    // update

    async findOneAndUpdate ({
   filter ,
    update,
    options= {new :true},
    populate=[]
    }:{
      filter: QueryFilter<IRowDoc>,
      update: UpdateQuery<IRowDoc>,
      options?: QueryOptions<IRowDoc> & ReturnsNewDoc,
      populate?:PopulateOptions[]
    }):Promise< HydratedDocument<IRowDoc> |null>{
        if (Array.isArray(update)) {
            return  await this.model.findOneAndUpdate (
            filter ,
             [
            ...update,
            { $set: { __v: { $add: [{ $ifNull: ["$__v", 0] }, 1] } } }
         ],
         {new:true,...options,updatePipeline:true}).populate(populate)
        }
      return  await this.model.findOneAndUpdate (filter , {...update, $inc:{__v:1}},options).populate(populate)
    }

     async findByIdAndUpdate ({
        _id ,
        update,
        options
        }:{
         _id: Types.ObjectId,
        update: UpdateQuery<IRowDoc>,
        options?: QueryOptions<IRowDoc> & ReturnsNewDoc
        }):Promise< HydratedDocument<IRowDoc> |null>{
        return  await this.model.findByIdAndUpdate ( _id , {...update, $inc:{__v:1}},options)
        }

    async updateOne ({
   filter ,
    update,
    options
    }:{
        filter: QueryFilter<IRowDoc>,
        update: UpdateQuery<IRowDoc> | UpdateWithAggregationPipeline,
         options?:  UpdateOptions| null
    }):Promise<UpdateWriteOpResult>{
      return  await this.model.updateOne(filter , {...update, $inc:{__v:1}},options)
    }

    async updateMany ({
   filter ,
    update,
    options
    }:{
        filter: QueryFilter<IRowDoc>,
        update: UpdateQuery<IRowDoc> | UpdateWithAggregationPipeline,
         options?:  UpdateOptions| null
    }):Promise<UpdateWriteOpResult>{
       return await this.model.updateMany(filter , update,options)
    }

    // DELETE

     async  findOneAndDelete ({
   filter ,
     }:{
        filter: QueryFilter<IRowDoc>,
     }):Promise< HydratedDocument<IRowDoc> |null>{
      return  await this.model.findOneAndDelete(filter )
    }

     async  findByIdAndDelete ({
    _id ,
     }:{
         _id: Types.ObjectId,
     }):Promise< HydratedDocument<IRowDoc> |null>{
      return  await this.model.findByIdAndDelete( _id )
    }
    async deleteOne({
        filter = {},
        }: { filter: QueryFilter<IRowDoc> & { force?: boolean };}): Promise<DeleteResult> {
        const { force, ...rest } = filter;
        return await this.model.deleteOne(rest as QueryFilter<IRowDoc>);
        }

    async deleteMany ({
   filter ,
     }:{
        filter: QueryFilter<IRowDoc>,
     }):Promise<DeleteResult>{

       return await this.model. deleteMany(filter )
    }

}