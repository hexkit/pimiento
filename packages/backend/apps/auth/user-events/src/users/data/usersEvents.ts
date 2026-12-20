export const USERS_EVENTS_EXCHANGE: string = 'users.events';

export const USERS_CREATED_SUBJECT: string = 'auth.users.created';
export const USERS_DELETED_SUBJECT: string = 'auth.users.deleted';

export const USERS_CREATED_ADDRESS: string = `/exchanges/${USERS_EVENTS_EXCHANGE}/${USERS_CREATED_SUBJECT}`;
export const USERS_DELETED_ADDRESS: string = `/exchanges/${USERS_EVENTS_EXCHANGE}/${USERS_DELETED_SUBJECT}`;
