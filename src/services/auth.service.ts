import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/user.repository';
import { RefreshTokenRepository } from '../repositories/refreshToken.repository';
import { JwtUtil } from '../utils/jwt.util';
import { User, UserRole } from '../entities/User';

interface RegisterDto {
  fullName: string;
  birthDate: Date;
  email: string;
  password: string;
}

interface LoginDto {
  email: string;
  password: string;
}

interface AuthResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  private userRepo: UserRepository;
  private refreshTokenRepo: RefreshTokenRepository;

  constructor() {
    this.userRepo = new UserRepository();
    this.refreshTokenRepo = new RefreshTokenRepository();
  }

  async register(data: RegisterDto): Promise<AuthResponse> {
    const existingUser = await this.userRepo.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    const user = await this.userRepo.create({
      ...data,
      password: hashedPassword,
      role: UserRole.USER,
      isActive: true
    });

    const tokens = await this.generateTokens(user);
    const { password, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      ...tokens
    };
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    const user = await this.userRepo.findByEmail(data.email);
    
    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('Account is blocked');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const tokens = await this.generateTokens(user);
    const { password, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      ...tokens
    };
  }

  // Token rotation pattern: generate new refresh token on each refresh
  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = JwtUtil.verifyRefreshToken(refreshToken);
      const tokenRecord = await this.refreshTokenRepo.findByToken(refreshToken);
      
      if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
        throw new Error('Invalid refresh token');
      }

      const user = await this.userRepo.findById(payload.userId);
      
      if (!user || !user.isActive) {
        throw new Error('User not found or blocked');
      }

      await this.refreshTokenRepo.deleteByToken(refreshToken);
      return this.generateTokens(user);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepo.deleteByToken(refreshToken);
  }

  // Generate access token (15min, stateless) and refresh token (7d, stored in DB)
  private async generateTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = JwtUtil.generateAccessToken(payload);
    const refreshToken = JwtUtil.generateRefreshToken(payload);
    
    const expiresAt = JwtUtil.getRefreshTokenExpiryDate();
    await this.refreshTokenRepo.create(refreshToken, user.id, expiresAt);

    return { accessToken, refreshToken };
  }
}

