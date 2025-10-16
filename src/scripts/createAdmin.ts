import 'reflect-metadata';
import * as readline from 'readline';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database';
import { UserRepository } from '../repositories/user.repository';
import { UserRole } from '../entities/User';
import dotenv from 'dotenv';

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query: string): Promise<string> => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

const createAdminUser = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    console.log('✅ Подключение к базе данных установлено\n');

    const userRepo = new UserRepository();

    console.log('=== Создание администратора ===\n');

    const fullName = await question('Введите ФИО: ');
    const birthDateStr = await question('Введите дату рождения (YYYY-MM-DD): ');
    const email = await question('Введите email: ');
    const password = await question('Введите пароль: ');

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      console.error('\n❌ Пользователь с таким email уже существует');
      rl.close();
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await userRepo.create({
      fullName,
      birthDate: new Date(birthDateStr),
      email,
      password: hashedPassword,
      role: UserRole.ADMIN,
      isActive: true
    });

    console.log('\n✅ Администратор успешно создан!');
    console.log(`ID: ${admin.id}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Роль: ${admin.role}\n`);

    rl.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Ошибка при создании администратора:', error);
    rl.close();
    process.exit(1);
  }
};

createAdminUser();

