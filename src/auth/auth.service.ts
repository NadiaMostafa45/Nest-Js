import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';

export interface AuthUser {
  id: number;
  email: string;
  role: string;
}

@Injectable()
export class AuthService {
  private sessions = new Map<string, AuthUser>();

  constructor(private readonly userService: UserService) {}

  login(email: string, password: string) {
    const user = this.userService.validateCredentials(email, password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = Buffer.from(`${user.id}:${user.role}:${Date.now()}`).toString(
      'base64',
    );

    this.sessions.set(token, {
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return { token };
  }

  validateToken(token: string) {
    return this.sessions.get(token) ?? null;
  }
}
