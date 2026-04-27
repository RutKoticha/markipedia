import { Schema, model } from "mongoose";
import { IArticle } from "./articles.types";
import slugify from "slugify";

const articleSchema = new Schema<IArticle>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    content: {
      type: String,
      required: true,
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    tags: {
      type: [String],
      index: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },

    version: {
      type: Number,
      default: 1,
    },

    viewCount: {
      type: Number,
      default: 0,
      index: true,
    },

    slug: {
      type: String,
      unique: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

articleSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    const baseSlug = slugify(this.title, {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g,
    }).substring(0, 50);

    if (this.isNew) {
      const timestamp = Math.floor(Date.now() / 1000);
      this.slug = `${baseSlug}-${timestamp}`;
    } else {
      if (!this.slug) {
        const timestamp = Math.floor(Date.now() / 1000);
        this.slug = `${baseSlug}-${timestamp}`;
      }
    }
  }

  if (!this.slug && this.title) {
    const baseSlug = slugify(this.title, {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g,
    }).substring(0, 50);
    const timestamp = Math.floor(Date.now() / 1000);
    this.slug = `${baseSlug}-${timestamp}`;
  }

  next();
});

export const Article = model<IArticle>("Article", articleSchema);
