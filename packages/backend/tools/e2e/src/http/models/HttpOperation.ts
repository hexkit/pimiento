export interface HttpOperation {
  method: 'DELETE' | 'GET' | 'POST' | 'PUT';
  path: string;
}
