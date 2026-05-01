import { Test, TestingModule } from '@nestjs/testing';
import { UserRepository } from './user.repository';
import { PrismaService } from '../../../shared/prisma/prisma.service';

describe('UserRepository', () => {
  let repository: UserRepository;
  let prisma: PrismaService;

  const mockPrisma = {
    client: {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRepository,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    repository = module.get<UserRepository>(UserRepository);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should find by id', async () => {
    mockPrisma.client.user.findUnique.mockResolvedValue({ id: 'u1' });
    const user = await repository.findById('u1');
    expect(user.id).toBe('u1');
  });

  it('should find by phone', async () => {
    mockPrisma.client.user.findUnique.mockResolvedValue({ phone: 'p1' });
    const user = await repository.findByPhone('p1');
    expect(user.phone).toBe('p1');
  });

  it('should find by email', async () => {
    mockPrisma.client.user.findUnique.mockResolvedValue({ email: 'e1' });
    const user = await repository.findByEmail('E1');
    expect(user.email).toBe('e1');
  });

  it('should create user', async () => {
    mockPrisma.client.user.create.mockResolvedValue({ id: 'u1' });
    const user = await repository.create({ name: 'test' });
    expect(user.id).toBe('u1');
  });

  it('should update user', async () => {
    mockPrisma.client.user.update.mockResolvedValue({ id: 'u1' });
    const user = await repository.update('u1', { name: 'test' });
    expect(user.id).toBe('u1');
  });
});
