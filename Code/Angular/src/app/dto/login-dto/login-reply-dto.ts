import { Roles } from "../../roles/roles";

export class LoginReplyDto {
  id!: number;
  name!: string;
  fname!: string;
  role!: Roles; //@ anasElb : redd l baal, @Ahmed : gha thenna rah spring kay3ti String f token
  token!: string;
}
