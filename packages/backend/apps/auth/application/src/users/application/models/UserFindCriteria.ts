export interface UserFindCriteria {
  email: string | undefined;
  emailLike: string | undefined;
  id: string | undefined;
  limit: number;
  offset: number;
}
