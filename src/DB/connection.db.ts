import { connect } from "mongoose"
import { DB_URL_ONLINE } from "../config/config.service"


const connectionDB =async ()=>{
    try {
        await connect(DB_URL_ONLINE, {serverSelectionTimeoutMS:3000})
        console.log(`DB connect successfully 👌`);
        
    } catch (error) {
        console.log(`Fail to connect DB 😒`,error);
        throw error;
    }
}

export default connectionDB