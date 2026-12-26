import {  IFriendRequest} from "../../common/interfaces";
import {  FriendRequestModel } from "../model";
 import { DataBaseRepository } from "./base.repository";
 


export class FriendRequestRepository extends DataBaseRepository<IFriendRequest> {
    constructor(){
        super(FriendRequestModel)
    }
}

