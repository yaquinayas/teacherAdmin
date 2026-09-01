export interface AuthSession {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthenticatedUser {
  userId: string
  email: string
  permissionIds: string[]
}

export interface TokenResponse {
  token: string
  access_token: string
  refresh_token: string
  token_type: 'Bearer'
  expires_in: number
}
