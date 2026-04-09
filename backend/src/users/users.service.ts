import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.seedUsers();
  }

  private async seedUsers() {
    const adminExists = await this.usersRepository.findOne({
      where: { email: 'admin@taskmanager.com' },
    });

    if (!adminExists) {
      const adminPassword = await bcrypt.hash('admin123', 10);
      await this.usersRepository.save({
        email: 'admin@taskmanager.com',
        password: adminPassword,
        name: 'Admin User',
        role: Role.ADMIN,
      });
      console.log('Admin user seeded: admin@taskmanager.com / admin123');
    }

    const userExists = await this.usersRepository.findOne({
      where: { email: 'john@taskmanager.com' },
    });

    if (!userExists) {
      const userPassword = await bcrypt.hash('user123', 10);
      await this.usersRepository.save({
        email: 'john@taskmanager.com',
        password: userPassword,
        name: 'John Doe',
        role: Role.USER,
      });
      console.log('Normal user seeded: john@taskmanager.com / user123');
    }

    const janeExists = await this.usersRepository.findOne({
      where: { email: 'jane@taskmanager.com' },
    });

    if (!janeExists) {
      const janePassword = await bcrypt.hash('user123', 10);
      await this.usersRepository.save({
        email: 'jane@taskmanager.com',
        password: janePassword,
        name: 'Jane Smith',
        role: Role.USER,
      });
      console.log('Jane user seeded: jane@taskmanager.com / user123');
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: ['id', 'name', 'email', 'role', 'createdAt'],
    });
  }

  async findAllRegularUsers(): Promise<User[]> {
    return this.usersRepository.find({
      where: { role: Role.USER },
      select: ['id', 'name', 'email', 'role'],
    });
  }
}
