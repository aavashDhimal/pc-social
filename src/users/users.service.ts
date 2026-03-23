import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserSchema, UserDocument } from './schemas/user.schema';
import { CreateUserInput } from './dto/create-user.input';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(UserSchema.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(input: CreateUserInput): Promise<UserDocument> {
    const existing = await this.userModel.findOne({ email: input.email });
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = input.password
      ? await bcrypt.hash(input.password, 12)
      : undefined;

    const user = new this.userModel({ ...input, password: hashedPassword });
    return user.save();
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).select('+password');
  }

  async findOrCreateOAuthUser(profile: {
    email: string;
    name?: string;
    avatarUrl?: string;
    provider: string;
    providerId: string;
  }): Promise<UserDocument> {
    let user = await this.userModel.findOne({
      oauthProvider: profile.provider,
      oauthProviderId: profile.providerId,
    });

    if (!user) {
      user = await this.userModel.findOneAndUpdate(
        { email: profile.email },
        {
          $setOnInsert: {
            email: profile.email,
            name: profile.name,
            avatarUrl: profile.avatarUrl,
            oauthProvider: profile.provider,
            oauthProviderId: profile.providerId,
          },
        },
        { upsert: true, new: true },
      );
    }

    return user!;
  }

  async findAll(): Promise<UserDocument[]> {
    return this.userModel.find();
  }
}
