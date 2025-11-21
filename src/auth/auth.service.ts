import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';
import { User } from './auth.entity/user.entity';
import { RegisterInput } from './dto/register.input/register.input';
import { LoginInput } from './dto/login.input/login.input';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async register(input: RegisterInput) {
    const user = await this.userRepo.findOne({ where: { email: input.email }});
    if (user) throw new Error('Email already exists');

    const hash = await bcrypt.hash(input.password, 10);

    const verifyCode = String(Math.floor(100000 + Math.random() * 900000));

    const newUser = this.userRepo.create({
      email: input.email,
      password: hash,
      verifyCode,
    });

    return this.userRepo.save(newUser);
  }

  async login(input: LoginInput) {
    const user = await this.userRepo.findOne({ where: { email: input.email }});
    if (!user) throw new Error('User not found');

    const valid = await bcrypt.compare(input.password, user.password);
    if (!valid) throw new Error('Invalid password');

    return user; 
  }

  async verifyCode(email: string, code: string) {
    const user = await this.userRepo.findOne({ where: { email }});
    if (!user) throw new Error('User not found');

    if (user.verifyCode !== code) throw new Error('Incorrect code');

    user.isVerified = true;
    return this.userRepo.save(user);
  }

  async forgotPassword(email: string) {
    const user = await this.userRepo.findOne({ where: { email }});
    if (!user) throw new Error('User not found');

    const verifyCode = String(Math.floor(100000 + Math.random() * 900000));

    user.verifyCode = verifyCode;
    await this.userRepo.save(user);

    return { message: "Verification code sent" };
  }
}
