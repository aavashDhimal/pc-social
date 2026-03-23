import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './models/user.model';
import { CreateUserInput } from './dto/create-user.input';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Mutation(() => User, { description: 'Register a new user' })
  async register(@Args('input') input: CreateUserInput): Promise<User> {
    const doc = await this.usersService.create(input);
    return this.toModel(doc);
  }

  @Query(() => User, { description: 'Get the currently authenticated user' })
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: User): Promise<User> {
    const doc = await this.usersService.findById(user.id);
    return this.toModel(doc);
  }

  @Query(() => [User], { description: 'List all users (admin)' })
  @UseGuards(JwtAuthGuard)
  async users(): Promise<User[]> {
    const docs = await this.usersService.findAll();
    return docs.map((d) => this.toModel(d));
  }

  private toModel(doc: any): User {
    return {
      id: doc._id.toString(),
      email: doc.email,
      name: doc.name,
      avatarUrl: doc.avatarUrl,
      roles: doc.roles ?? ['user'],
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
