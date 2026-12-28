import z from "zod"
import { createComment, reactComment, replyComment} from "./comment.validation"
  

export type  CreateCommentParamsDto = z.infer<typeof  createComment.params>
export type  CreateCommentBodyDto = z.infer<typeof  createComment.body>


export type  CreateReplyOnCommentParamsDto = z.infer<typeof    replyComment.params>
export type  CreateReplyOnCommentBodyDto = z.infer<typeof    replyComment.body>

export type  DeleteCommentParamsDto = z.infer<typeof   replyComment.params>

export type  ReactCommentParamsDto = z.infer<typeof    reactComment.params>
export type  ReactCommentQueryDto = z.infer<typeof    reactComment.query>
  
 