export class ChangePasswordDTO {
  newPassword: string = "";

  constructor(newPassword: string) {
    this.newPassword = newPassword;
  }
}
