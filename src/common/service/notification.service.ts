import { initializeApp, cert, getApps, getApp, App } from "firebase-admin/app";
 import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
 
  export class NotificationService {
    private client : App
    constructor(){

 var serviceAccount =JSON.parse(readFileSync(
     resolve(process.cwd(),
     "src",
     "config",
     "social-media-app-7db58-firebase-adminsdk-fbsvc-54ce526350.json"),"utf8"
  ) );

    this.client = getApps().length
     ? getApp()
      : initializeApp({credential: cert(serviceAccount) });
  }

    async sendNotification ({
        token,
        data
    }:{
        token:string,
        data:{title:string , body :string}
    }){
        const message = {
            token,
            notification: {
            title: data.title,
            body: data.body,
            },
    }
        return await getMessaging(this.client).send(message)
    }

    async sendNotifications ({
        tokens,
        data
    }:{
        tokens:string[],
        data:{title:string , body :string}
    }){
        Promise.allSettled(
            tokens.map(token =>{
                return this.sendNotification({token , data})
            })
        )
     }
}

export const notificationService = new NotificationService()