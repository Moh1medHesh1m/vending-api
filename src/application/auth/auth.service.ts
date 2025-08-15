import { UserRepo } from '../ports/user.repo';
import { HasherPort } from '../ports/hasher.port';
import { JwtPort } from '../ports/jwt.port';
import { UserRole } from '../../domain/enums/user-role.enum';
import { ValidationError, ConflictError } from '../../infrastructure/errors/errors';

export interface RegisterInput {
  username: string;
  password: string;
  role: UserRole;
}

export interface LoginInput {
  username: string;
  password: string;
}

export class AuthApplicationService {
  constructor(
    private readonly users: UserRepo,
    private readonly hasher: HasherPort,
    private readonly jwt: JwtPort,
  ) {}

  async register(dto: RegisterInput) {
    try {
      const passwordHash = await this.hasher.hash(dto.password);
      const id = await this.users.create({ username: dto.username, passwordHash, role: dto.role });
      const accessToken = await this.jwt.sign({ sub: id, role: dto.role, username: dto.username }, { expiresIn: '2h' });
      return { accessToken };
    } catch (error: any) {
      // Handle unique constraint violation for username
      if (error.code === '23505' || error.constraint?.includes('username')) {
        throw new ConflictError(`Username '${dto.username}' is already taken`);
      }
      throw error;
    }
  }

  async login(dto: LoginInput) {
    const u = await this.users.findByUsername(dto.username);
    if (!u) throw new ValidationError('Invalid credentials');
    const ok = await this.hasher.verify(u.passwordHash, dto.password);
    if (!ok) throw new ValidationError('Invalid credentials');
    const accessToken = await this.jwt.sign({ sub: u.id, role: u.role, username: u.username }, { expiresIn: '2h' });
    return { accessToken };
  }
}


