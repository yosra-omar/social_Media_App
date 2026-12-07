import { Types } from "mongoose";


export interface ILoginResponse {
    refresh_token:  string;
    access_token:string
}

export interface ISignupResponse {
  id: Types.ObjectId;
  username: string;
  email: string;
  createdAt?: Date |undefined;
}