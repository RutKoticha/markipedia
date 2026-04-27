
import { IBaseDocument } from "@/shared/base/base.model";

export interface IUser extends IBaseDocument {
  email: string;
  displayName: string;
  bio?: string;
  avatar?: string;
  location?: string;
  website?: string;

  password?: string;
  emailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;

  providers: {
    google?: {
      id: string;
      email: string;
      avatar?: string;
    };
    github?: {
      id: string;
      username: string;
      email: string;
      avatar?: string;
    };
  };

  isActive: boolean;
  role: "user" | "moderator" | "admin";
  lastLoginAt?: Date;

  articlesAuthored: string[];
  articlesContributed: string[];

  stats: {
    articlesCreated: number;
    editsAccepted: number;
    editsSuggested: number;
    totalContributions: number;
  };
}

export interface IUserAuth extends IUser {
  generateAuthToken(): string;
  toPublicProfile(): Partial<IUser>;
}
