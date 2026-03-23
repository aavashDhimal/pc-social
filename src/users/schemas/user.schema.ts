import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<UserSchema>;

@Schema({ timestamps: true })
export class UserSchema {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop()
  name?: string;

  @Prop({ default: true })
  emailVerified!: boolean;

  @Prop()
  avatarUrl?: string;

  /** Hashed password — optional for OAuth-only users */
  @Prop({ select: false })
  password?: string;

  /** OAuth provider name, e.g. "google" */
  @Prop()
  oauthProvider?: string;

  /** OAuth provider's user ID */
  @Prop()
  oauthProviderId?: string;

  @Prop({ type: [String], default: ['user'] })
  roles!: string[];
}

export const UserMongoSchema = SchemaFactory.createForClass(UserSchema);
