import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let users: jest.Mocked<Pick<UsersService, 'findByEmail' | 'create'>>;
  let jwt: jest.Mocked<Pick<JwtService, 'signAsync'>>;

  beforeEach(async () => {
    users = { findByEmail: jest.fn(), create: jest.fn() };
    jwt = { signAsync: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: users },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  const makeUser = (over: Partial<User> = {}): User => ({
    id: 'u1',
    email: 'a@b.com',
    passwordHash: 'hash',
    createdAt: new Date('2026-08-24T00:00:00Z'),
    updatedAt: new Date('2026-08-24T00:00:00Z'),
    ...over,
  });

  describe('register', () => {
    it('hashes the password, persists, and returns a user without the hash', async () => {
      users.findByEmail.mockResolvedValue(null);
      users.create.mockImplementation((email, passwordHash) =>
        Promise.resolve(makeUser({ email, passwordHash })),
      );

      const result = await service.register({
        email: 'new@b.com',
        password: 'supersecret',
      });

      expect(users.create).toHaveBeenCalledTimes(1);
      const [, storedHash] = users.create.mock.calls[0];
      expect(storedHash).not.toBe('supersecret');
      await expect(bcrypt.compare('supersecret', storedHash)).resolves.toBe(
        true,
      );
      expect(result).toEqual({
        id: 'u1',
        email: 'new@b.com',
        createdAt: new Date('2026-08-24T00:00:00Z'),
      });
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('rejects a duplicate email with 409', async () => {
      users.findByEmail.mockResolvedValue(makeUser());

      await expect(
        service.register({ email: 'a@b.com', password: 'supersecret' }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(users.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('returns a signed token for valid credentials', async () => {
      const passwordHash = await bcrypt.hash('supersecret', 10);
      users.findByEmail.mockResolvedValue(makeUser({ passwordHash }));
      jwt.signAsync.mockResolvedValue('signed.jwt.token');

      const result = await service.login({
        email: 'a@b.com',
        password: 'supersecret',
      });

      expect(result).toEqual({ access_token: 'signed.jwt.token' });
      expect(jwt.signAsync).toHaveBeenCalledWith({
        sub: 'u1',
        email: 'a@b.com',
      });
    });

    it('rejects a wrong password with 401', async () => {
      const passwordHash = await bcrypt.hash('supersecret', 10);
      users.findByEmail.mockResolvedValue(makeUser({ passwordHash }));

      await expect(
        service.login({ email: 'a@b.com', password: 'wrong-password' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(jwt.signAsync).not.toHaveBeenCalled();
    });

    it('rejects an unknown email with 401', async () => {
      users.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'nobody@b.com', password: 'supersecret' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
