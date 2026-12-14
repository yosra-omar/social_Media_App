import { HydratedDocument } from "mongoose";


export interface IPaginate<IRowDoc>{
            docs:HydratedDocument<IRowDoc>[],
            currentPage?: number| string  |  undefined,
            pageSize?: number| string  |  undefined,
            pages?: number| string  
}