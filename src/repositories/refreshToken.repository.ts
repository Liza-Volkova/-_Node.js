import { AppDataSource } from '../config/database';
import { RefreshToken } from '../entities/RefreshToken';
import { Repository } from 'typeorm';

export class RefreshTokenRepository {
  private repository: Repository<RefreshToken>;

  constructor() {
    this.repository = AppDataSource.getRepository(RefreshToken);
  }

  async create(token: string, userId: string, expiresAt: Date): Promise<RefreshToken> {
    const refreshToken = this.repository.create({ token, userId, expiresAt });
    return await this.repository.save(refreshToken);
  }

  async findByToken(token: string): Promise<RefreshToken | null> {
    return this.repository.findOne({ where: { token }, relations: ['user'] });
  }

  async deleteByToken(token: string): Promise<void> {
    await this.repository.delete({ token });
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.repository.delete({ userId });
  }

  async deleteExpired(): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .delete()
      .where('expiresAt < :now', { now: new Date() })
      .execute();
  }
}

