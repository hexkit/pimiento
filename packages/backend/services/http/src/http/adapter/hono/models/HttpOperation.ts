export interface HttpOperation {
  body: boolean;
  method: string;
  path: string;
  queryParameters?: readonly string[];
  refusesBody?: boolean;
}
