import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jwtConstants } from './constants';
import { Request } from 'express';
import { compactDecrypt } from 'jose';
import { createHash } from 'crypto';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      // Decrypt the token
      const ENCRYPTION_KEY = this.deriveKey(process.env.JWT_SECRET!);

      const { plaintext } = await compactDecrypt(token, ENCRYPTION_KEY);
      const decryptedToken = new TextDecoder().decode(plaintext);

      // Attach the decrypted token to the request
      request.headers['authorization'] = `Bearer ${decryptedToken}`;
    } catch(err) {
      throw new UnauthorizedException();
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private deriveKey(secret: string): Uint8Array {
    return createHash('sha256').update(secret).digest(); 
  }
}
