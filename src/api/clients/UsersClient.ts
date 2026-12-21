import { ApiClient } from '../ApiClient';
import type { ApiResponse } from '../ApiResponse';
import { UserSchema, TokenSchema, paginated, type RegisterUser } from '../schemas';
import { z } from 'zod';

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

const LogoutSchema = z.object({ message: z.string() });
const UserPageSchema = paginated(UserSchema);

/** `/users` endpoints: registration, authentication and profile. */
export class UsersClient extends ApiClient {
  /** `POST /users/register` — creates a customer account. Success: 201. */
  async register(
    user: RegisterUser | Record<string, unknown>,
  ): Promise<ApiResponse<typeof UserSchema>> {
    return this.send('POST', '/users/register', UserSchema, { data: user });
  }

  /** `POST /users/login` — exchanges credentials for a JWT. Success: 200. */
  async login(credentials: LoginRequest): Promise<ApiResponse<typeof TokenSchema>> {
    return this.send('POST', '/users/login', TokenSchema, { data: credentials });
  }

  /** `GET /users/me` — profile of the token owner. Requires a token. */
  async me(): Promise<ApiResponse<typeof UserSchema>> {
    return this.send('GET', '/users/me', UserSchema);
  }

  /** `GET /users/logout` — invalidates the current token. Requires a token. */
  async logout(): Promise<ApiResponse<typeof LogoutSchema>> {
    return this.send('GET', '/users/logout', LogoutSchema);
  }

  /** `GET /users` — paginated customer accounts. Administrators only. */
  async list(page = 1): Promise<ApiResponse<typeof UserPageSchema>> {
    return this.send('GET', '/users', UserPageSchema, { params: { page } });
  }
}
