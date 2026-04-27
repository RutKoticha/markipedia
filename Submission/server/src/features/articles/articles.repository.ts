import { Article } from "./articles.model";
import { ArticleView } from "./article-views.model";
import { IArticle } from "./articles.types";

export class ArticleRepository {
  async create(articleData: Partial<IArticle>): Promise<IArticle> {
    const article = new Article(articleData);
    return article.save();
  }

  async findById(id: string): Promise<IArticle | null> {
    return Article.findById(id).populate("author", "displayName avatar").exec();
  }

  async findByIdForAuth(id: string): Promise<IArticle | null> {
    return Article.findById(id).exec();
  }

  async findBySlug(slug: string): Promise<IArticle | null> {
    return Article.findOne({ slug })
      .populate("author", "displayName avatar")
      .exec();
  }

  async findBySlugForAuth(slug: string): Promise<IArticle | null> {
    return Article.findOne({ slug }).exec();
  }

  async findAll(
    limit: number,
    page: number,
    status?: string
  ): Promise<{ articles: IArticle[]; total: number }> {
    const query = status ? { status } : { status: "published" };
    const articles = await Article.find(query)
      .populate("author", "displayName avatar")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(limit * (page - 1))
      .exec();

    const total = await Article.countDocuments(query);
    return { articles, total };
  }

  async findByAuthor(
    authorId: string,
    limit: number,
    page: number
  ): Promise<{ articles: IArticle[]; total: number }> {
    const query = { author: authorId };
    const articles = await Article.find(query)
      .populate("author", "displayName avatar")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(limit * (page - 1))
      .exec();

    const total = await Article.countDocuments(query);
    return { articles, total };
  }

  async update(id: string, updateData: any): Promise<IArticle | null> {
    return Article.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  async delete(id: string): Promise<IArticle | null> {
    return Article.findByIdAndDelete(id).exec();
  }

  async findFeaturedArticles(limit: number = 6): Promise<IArticle[]> {
    return Article.find({ status: "published" })
      .populate("author", "displayName avatar")
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("title slug author tags createdAt updatedAt viewCount")
      .exec();
  }

  async incrementViewCount(id: string): Promise<void> {
    await Article.findByIdAndUpdate(id, { $inc: { viewCount: 1 } }).exec();
  }

  async hasUserViewedArticle(
    articleId: string,
    userId?: string,
    ipAddress?: string
  ): Promise<boolean> {
    if (userId) {
      // Check if user has viewed this article before
      const existingView = await ArticleView.findOne({
        article: articleId,
        user: userId,
      });
      return !!existingView;
    } else if (ipAddress) {
      // Check if IP address has viewed this article before (for anonymous users)
      const existingView = await ArticleView.findOne({
        article: articleId,
        ipAddress: ipAddress,
        user: { $exists: false },
      });
      return !!existingView;
    }
    return false;
  }

  async recordArticleView(
    articleId: string,
    userId?: string,
    ipAddress?: string
  ): Promise<void> {
    const viewData: any = {
      article: articleId,
      viewedAt: new Date(),
    };

    if (userId) {
      viewData.user = userId;
    } else if (ipAddress) {
      viewData.ipAddress = ipAddress;
    }

    try {
      await ArticleView.create(viewData);
      await this.incrementViewCount(articleId);
    } catch (error) {
      // Handle duplicate key error (user already viewed this article)
      if ((error as any).code === 11000) {
        // Duplicate view attempt - do nothing
        return;
      }
      throw error;
    }
  }

  async searchArticles(
    query?: string,
    tags?: string[],
    page: number = 1,
    limit: number = 10
  ): Promise<{ articles: IArticle[]; total: number }> {
    const filter: any = { status: "published" };

    // Add text search if query is provided
    if (query && query.trim()) {
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { content: { $regex: query, $options: "i" } },
      ];
    }

    // Add tag filters if provided
    if (tags && tags.length > 0) {
      filter.tags = { $in: tags };
    }

    const articles = await Article.find(filter)
      .populate("author", "displayName avatar")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(limit * (page - 1))
      .select("title slug author tags createdAt updatedAt viewCount content")
      .exec();

    const total = await Article.countDocuments(filter);

    return { articles, total };
  }

  async getAllTags(): Promise<string[]> {
    const result = await Article.aggregate([
      { $match: { status: "published" } },
      { $unwind: "$tags" },
      { $group: { _id: "$tags" } },
      { $sort: { _id: 1 } },
    ]);

    return result.map((item) => item._id);
  }
}

export const articleRepository = new ArticleRepository();
