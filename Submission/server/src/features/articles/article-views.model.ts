import { Schema, model, Types } from "mongoose";

export interface IArticleView {
  _id: Types.ObjectId;
  article: Types.ObjectId;
  user?: Types.ObjectId; // Optional for anonymous users
  ipAddress?: string; // Fallback for non-logged-in users
  viewedAt: Date;
}

const articleViewSchema = new Schema<IArticleView>(
  {
    article: {
      type: Schema.Types.ObjectId,
      ref: "Article",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    ipAddress: {
      type: String,
      index: true,
    },
    viewedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure unique views per user/article or ip/article
articleViewSchema.index({ article: 1, user: 1 }, { sparse: true });
articleViewSchema.index({ article: 1, ipAddress: 1 }, { sparse: true });

export const ArticleView = model<IArticleView>(
  "ArticleView",
  articleViewSchema
);
