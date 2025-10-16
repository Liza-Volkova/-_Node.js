import { UserRepository } from '../repositories/user.repository';
import { User, UserRole } from '../entities/User';

export class UserService {
  private userRepo: UserRepository;

  constructor() {
    this.userRepo = new UserRepository();
  }

  // Access: ADMIN can view any user, USER can view only themselves
  async getUserById(id: string, requestingUser: User): Promise<Omit<User, 'password'>> {
    const user = await this.userRepo.findById(id);
    
    if (!user) {
      throw new Error('User not found');
    }

    if (requestingUser.role !== UserRole.ADMIN && requestingUser.id !== id) {
      throw new Error('Insufficient permissions to view this user');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Access: ADMIN only
  async getAllUsers(requestingUser: User): Promise<Omit<User, 'password'>[]> {
    if (requestingUser.role !== UserRole.ADMIN) {
      throw new Error('Only administrators can view the list of users');
    }

    const users = await this.userRepo.findAll();
    
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  // Access: ADMIN can block any user, USER can block themselves
  async blockUser(id: string, requestingUser: User): Promise<Omit<User, 'password'>> {
    if (requestingUser.role !== UserRole.ADMIN && requestingUser.id !== id) {
      throw new Error('Insufficient permissions to block this user');
    }

    const user = await this.userRepo.blockUser(id);
    
    if (!user) {
      throw new Error('User not found');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

