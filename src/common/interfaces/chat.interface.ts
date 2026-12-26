import { Types } from "mongoose";
import { IUser } from "./user.interface";
import {  ChatEnum } from "../enums";
import { IReaction } from "./post.interface";

export interface IMessage {
    content?:string;
    attachments? :string[];

    reactions?: IReaction[];
    tags?:Types.ObjectId[] |  IUser[];
 
    createdBy :Types.ObjectId | IUser,
 
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    restoredAt?:Date;
}

export interface IChat {

     participants :Types.ObjectId[] |  IUser[]; 
    createdBy :Types.ObjectId | IUser;
    type:ChatEnum;
    messages:IMessage[];

    //ovm

    group:string,
    group_image?:string,
    roomId:string;
     
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
    restoredAt?:Date;
}