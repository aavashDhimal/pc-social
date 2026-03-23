import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { LoginInput } from './dto/login.input';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { AuthPayload } from './models/auth-payload.model';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(input: LoginInput): Promise<AuthPayload> {
    const user = await this.usersService.findByEmail(input.email);
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(input.password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueToken(user._id.toString(), user.email, user.roles);
  }

  issueToken(userId: string, email: string, roles: string[]): AuthPayload {
    const payload: JwtPayload = { sub: userId, email, roles };
    const expiresIn = this.config.get('JWT_EXPIRES_IN', '7d') as string;
    const accessToken = this.jwtService.sign(payload as any, { expiresIn: expiresIn as any });
    return { accessToken, tokenType: 'Bearer', expiresIn };
  }
}
