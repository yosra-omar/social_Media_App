import { Types } from "mongoose";
import { IUser } from "./user.interface";


export interface IFriendRequest {
  from: Types.ObjectId|IUser|string;
  to: Types.ObjectId|IUser|string;
  createdAt?: Date;
  updatedAt?: Date;
}