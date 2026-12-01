
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { UpdateAccountDto } from './dto/update-account.dto.js';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAccountDto) {
    return this.prisma.db.orm.public.TradingAccount.create({
      provider: dto.provider ?? 'MyFundedPerps',
      externalId: dto.externalId ?? null,
      name: dto.name ?? null,
      status: 'ACTIVE',
    });
  }

  async findAll() {
    return this.prisma.db.orm.public.TradingAccount
      .where({})
      .all();
  }

  async findOne(id: number) {
    const account = await this.prisma.db.orm.public.TradingAccount
      .where({ id })
      .first();

    if (!account) throw new NotFoundException('Account not found');

    return account;
  }

  async update(id: number, dto: UpdateAccountDto) {
    const account = await this.prisma.db.orm.public.TradingAccount
      .where({ id })
      .update(dto);

    if (!account) throw new NotFoundException('Account not found');

    return account;
  }

  async remove(id: number) {
    const account = await this.prisma.db.orm.public.TradingAccount
      .where({ id })
      .delete();

    if (!account) throw new NotFoundException('Account not found');

    return account;
  }
}
