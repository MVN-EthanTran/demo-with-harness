import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Pick<Repository<User>, 'findOne' | 'create' | 'save'>>;

  beforeEach(async () => {
    repo = { findOne: jest.fn(), create: jest.fn(), save: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repo },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  it('findByEmail queries the repository by email', async () => {
    const user = { id: 'u1', email: 'a@b.com' } as User;
    repo.findOne.mockResolvedValue(user);

    await expect(service.findByEmail('a@b.com')).resolves.toBe(user);
    expect(repo.findOne).toHaveBeenCalledWith({ where: { email: 'a@b.com' } });
  });

  it('create builds an entity and saves it', async () => {
    const built = { email: 'a@b.com', passwordHash: 'h' } as User;
    const saved = { id: 'u1', ...built };
    repo.create.mockReturnValue(built);
    repo.save.mockResolvedValue(saved);

    await expect(service.create('a@b.com', 'h')).resolves.toBe(saved);
    expect(repo.create).toHaveBeenCalledWith({
      email: 'a@b.com',
      passwordHash: 'h',
    });
    expect(repo.save).toHaveBeenCalledWith(built);
  });
});
