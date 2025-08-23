export interface IResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface ErrorResponse {
  statusCode: number;
  message: string | string[];
  timestamp: string;
  path: string;
  method: string;
}