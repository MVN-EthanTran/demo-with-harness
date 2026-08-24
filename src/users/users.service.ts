import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

/**
 * Data-access boundary for users. All persistence goes through the injected
 * repository (docs/DATABASE.md) — callers never touch TypeORM directly.
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOne({ where: { email } });
  }

  create(email: string, passwordHash: string): Promise<User> {
    const user = this.users.create({ email, passwordHash });
    return this.users.save(user);
  }
}
