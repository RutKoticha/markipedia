import { Schema, Document, Model } from "mongoose";
import { Types } from "mongoose";

// Base interface that all models will extend
export interface IBaseDocument extends Document {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  isDeleted: boolean;
}

// Base schema configuration
const baseSchemaOptions = {
  timestamps: true, // Automatically adds createdAt and updatedAt
  toJSON: {
    virtuals: true,
    transform: function (doc: any, ret: any) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: function (doc: any, ret: any) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};

// Base schema with common fields
export const createBaseSchema = <T extends IBaseDocument>(
  schemaDefinition: any,
  options: any = {}
): Schema<T> => {
  const schema = new Schema<T>(
    {
      ...schemaDefinition,
      isDeleted: {
        type: Boolean,
        default: false,
        index: true,
      },
      deletedAt: {
        type: Date,
        default: null,
      },
    },
    {
      ...baseSchemaOptions,
      ...options,
    }
  );

  // Add soft delete functionality
  schema.pre(/^find/, function (this: any) {
    if (!this.getQuery().includeDeleted) {
      this.where({ isDeleted: { $ne: true } });
    }
  });

  // Add instance methods
  schema.methods.softDelete = function (this: T) {
    this.isDeleted = true;
    this.deletedAt = new Date();
    return this.save();
  };

  schema.methods.restore = function (this: T) {
    this.isDeleted = false;
    this.deletedAt = undefined;
    return this.save();
  };

  return schema;
};

// Base static methods interface
export interface IBaseModel<T extends IBaseDocument> extends Model<T> {
  findWithDeleted(): any;
  findDeleted(): any;
}
