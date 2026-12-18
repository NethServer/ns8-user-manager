export interface BaseResponse {
  status: 'success' | 'failure'
  message: string
}

export interface ErrorResponse extends BaseResponse {
  error?: Array<{ error: string; field: string; parameter: string; value: string }>
}
