import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtPort } from '../../application/ports/jwt.port';

@Injectable()
export class JwtAdapter implements JwtPort {
  constructor(private readonly jwt: JwtService) {}
  sign(payload: Record<string, unknown>, options?: { expiresIn?: string | number }): Promise<string> {
    return this.jwt.signAsync(payload, options);
  }
}


