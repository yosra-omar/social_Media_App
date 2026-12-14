import { IComment } from "../../common/interfaces";
import { CommentModel } from "../model";
 import { DataBaseRepository } from "./base.repository";


export class CommentRepository extends DataBaseRepository<IComment> {
    constructor(){
        super(CommentModel)
    }
}

