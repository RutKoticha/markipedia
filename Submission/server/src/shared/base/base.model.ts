import { Schema, Document, Model } from "mongoose";
import { Types } from "mongoose";

export interface IBaseDocument extends Document {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  isDeleted: boolean;
}

const baseSchemaOptions = {
  timestamps: true,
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

  schema.pre(/^find/, function (this: any) {
    if (!this.getQuery().includeDeleted) {
      this.where({ isDeleted: { $ne: true } });
    }
  });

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

export interface IBaseModel<T extends IBaseDocument> extends Model<T> {
  findWithDeleted(): any;
  findDeleted(): any;
}
