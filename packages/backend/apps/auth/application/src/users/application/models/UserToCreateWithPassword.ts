export interface UserToCreateWithPassword {
  email: string;
  password: string;
  roles: readonly string[];
}
