import z from "zod"
import { createPost, reactOnPostGQL, PostIdParams, updatePost, reactPost } from "./post.validation"
  

export type  CreatePostBodyDto = z.infer<typeof  createPost.body>
export type  ReactPostQueryDto = z.infer<typeof   reactPost.query>
export type  ReactPostParamsDto = z.infer<typeof   reactPost.params>

export type  UpdatePostBodyDto = z.infer<typeof    updatePost.body>
export type  UpdatePostParamsDto = z.infer<typeof   reactPost.params>

export type  PostIdParamsDto = z.infer<typeof    PostIdParams.params>
 

export type  reactOnPostArgsDto = z.infer<typeof  reactOnPostGQL>
