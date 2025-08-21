export interface UserResponse {
  _id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

export interface JwtPayload {
  email: string;
  sub: string;
  iat?: number;
  exp?: number;
}
