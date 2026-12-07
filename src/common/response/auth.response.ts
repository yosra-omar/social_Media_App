import { Types } from "mongoose";


export interface ISignupResponse {
  id: Types.ObjectId;
  username: string;
  email: string;
  createdAt?: Date |undefined;
}