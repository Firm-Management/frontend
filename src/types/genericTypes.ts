export interface GenericApiResponse<T> {
  total: number;
  message: string;
  success: boolean;
  data: T;
}
