import { Schema, model, Document } from "mongoose";
import bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { IUser } from "./users.types";
import { config } from "../../shared/config/config";

export interface IUserDocument extends IUser {
  generateAuthToken(): string;
  toPublicProfile(): Partial<IUser>;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUserDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      index: true,
    },

    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 50,
    },

    bio: {
      type: String,
      maxlength: 500,
      trim: true,
    },

    avatar: {
      type: String,
      validate: {
        validator: (v: string) => !v || /^https?:\/\/.+/.test(v),
        message: "Avatar must be a valid URL",
      },
    },

    location: {
      type: String,
      maxlength: 100,
      trim: true,
    },

    website: {
      type: String,
      validate: {
        validator: (v: string) => !v || /^https?:\/\/.+/.test(v),
        message: "Website must be a valid URL",
      },
    },

    password: {
      type: String,
      minlength: 8,
      select: false,
    },

    emailVerified: {
      type: Boolean,
      default: false,
      index: true,
    },

    emailVerificationToken: {
      type: String,
      select: false,
    },

    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },

    providers: {
      google: {
        id: String,
        email: String,
        avatar: String,
      },
      github: {
        id: String,
        username: String,
        email: String,
        avatar: String,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["user", "moderator", "admin"],
      default: "user",
      index: true,
    },

    lastLoginAt: {
      type: Date,
      default: Date.now,
    },

    articlesAuthored: [
      {
        type: Schema.Types.ObjectId,
        ref: "Article",
      },
    ],

    articlesContributed: [
      {
        type: Schema.Types.ObjectId,
        ref: "Article",
      },
    ],

    stats: {
      articlesCreated: {
        type: Number,
        default: 0,
        min: 0,
      },
      editsAccepted: {
        type: Number,
        default: 0,
        min: 0,
      },
      editsSuggested: {
        type: Number,
        default: 0,
        min: 0,
      },
      totalContributions: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.password;
        delete ret.emailVerificationToken;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        return ret;
      },
    },
  }
);

userSchema.index({ email: 1, emailVerified: 1 });
userSchema.index({ "providers.google.id": 1 });
userSchema.index({ "providers.github.id": 1 });
userSchema.index({ reputation: -1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLoginAt: -1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

userSchema.methods.generateAuthToken = function (): string {
  const payload = {
    userId: this._id,
    email: this.email,
    role: this.role,
  };

  const secret = config.jwt.secret;
  const expiresIn = config.jwt.expiresIn;

  const options: jwt.SignOptions = {
    expiresIn: expiresIn as unknown as number,
  };

  return jwt.sign(payload, secret, options);
};

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;

  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toPublicProfile = function (): Partial<IUser> {
  const publicFields = {
    _id: this._id,
    displayName: this.displayName,
    bio: this.bio,
    avatar: this.avatar,
    location: this.location,
    website: this.website,
    role: this.role,
    stats: this.stats,
    createdAt: this.createdAt,
  };

  return publicFields;
};

userSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email: email.toLowerCase() });
};

userSchema.statics.findByProvider = function (
  provider: string,
  providerId: string
) {
  return this.findOne({ [`providers.${provider}.id`]: providerId });
};

export const User = model<IUserDocument>("User", userSchema);
