import { ArticleRepository, articleRepository } from "./articles.repository";
import { IArticle } from "./articles.types";
import { NotFoundError } from "../../shared/errors";
import {
  validateCreateArticle,
  validateUpdateArticle,
} from "./articles.validations";
import { userRepository } from "../users";

export class ArticleService {
  constructor(private readonly articleRepository: ArticleRepository) {}

  async createArticle(
    articleData: Partial<IArticle>,
    authorId: string
  ): Promise<IArticle> {
    validateCreateArticle(articleData);
    articleData.author = authorId;

    const newArticle = await this.articleRepository.create(articleData);

    await userRepository.update(authorId, {
      $push: { articlesAuthored: newArticle._id },
    });

    return newArticle;
  }

  async getArticleById(id: string): Promise<IArticle> {
    const article = await this.articleRepository.findById(id);

    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    return article;
  }

  async getArticleByIdForAuth(id: string): Promise<IArticle> {
    const article = await this.articleRepository.findByIdForAuth(id);

    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    return article;
  }

  async getArticleBySlug(
    slug: string,
    userId?: string,
    ipAddress?: string
  ): Promise<IArticle> {
    const article = await this.articleRepository.findBySlug(slug);

    if (!article) {
      throw new NotFoundError(`Article with slug ${slug} not found`);
    }

    if (article.status === "draft" && userId) {
      const authorId =
        typeof article.author === "object" && article.author._id
          ? article.author._id.toString()
          : article.author.toString();

      if (authorId !== userId) {
        throw new NotFoundError(`Article with slug ${slug} not found`);
      }
    } else if (article.status === "draft" && !userId) {
      throw new NotFoundError(`Article with slug ${slug} not found`);
    }

    // Track unique views for published articles only
    if (article.status === "published") {
      const hasViewed = await this.articleRepository.hasUserViewedArticle(
        article._id.toString(),
        userId,
        ipAddress
      );

      if (!hasViewed) {
        await this.articleRepository.recordArticleView(
          article._id.toString(),
          userId,
          ipAddress
        );
        // Update the article object to reflect the new view count
        article.viewCount = (article.viewCount || 0) + 1;
      }
    }

    return article;
  }

  async getArticleBySlugForAuth(slug: string): Promise<IArticle> {
    const article = await this.articleRepository.findBySlugForAuth(slug);

    if (!article) {
      throw new NotFoundError(`Article with slug ${slug} not found`);
    }

    return article;
  }

  async getAllArticles(
    limit: number = 10,
    page: number = 1,
    includeAll: boolean = false
  ): Promise<{
    articles: IArticle[];
    total: number;
    page: number;
    limit: number;
  }> {
    const status = includeAll ? undefined : "published";
    const result = await this.articleRepository.findAll(limit, page, status);
    return {
      ...result,
      page,
      limit,
    };
  }

  async getArticlesByAuthor(
    authorId: string,
    limit: number = 10,
    page: number = 1
  ): Promise<{
    articles: IArticle[];
    total: number;
    page: number;
    limit: number;
  }> {
    const result = await this.articleRepository.findByAuthor(
      authorId,
      limit,
      page
    );
    return {
      ...result,
      page,
      limit,
    };
  }

  async getPublicArticlesByAuthor(
    authorId: string,
    limit: number = 10,
    page: number = 1
  ): Promise<{
    articles: IArticle[];
    total: number;
    page: number;
    limit: number;
  }> {
    const result = await this.articleRepository.findByAuthor(
      authorId,
      limit,
      page
    );

    const publishedArticles = result.articles.filter(
      (article) => article.status === "published"
    );

    return {
      articles: publishedArticles,
      total: publishedArticles.length,
      page,
      limit,
    };
  }

  async updateArticle(
    id: string,
    updateData: Partial<IArticle>
  ): Promise<IArticle> {
    validateUpdateArticle(updateData);

    const article = await this.articleRepository.update(id, updateData);

    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    return article;
  }

  async deleteArticle(id: string): Promise<void> {
    const article = await this.articleRepository.delete(id);

    if (!article) {
      throw new NotFoundError(`Article with id ${id} not found`);
    }

    await userRepository.update(article.author as string, {
      $pull: { articlesAuthored: article._id },
    });
  }

  async getFeaturedArticles(): Promise<IArticle[]> {
    return this.articleRepository.findFeaturedArticles(6);
  }

  async searchArticles(
    query?: string,
    tags?: string[],
    page: number = 1,
    limit: number = 10
  ): Promise<{
    articles: IArticle[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const result = await this.articleRepository.searchArticles(
      query,
      tags,
      page,
      limit
    );
    return {
      articles: result.articles,
      total: result.total,
      page,
      totalPages: Math.ceil(result.total / limit),
    };
  }

  async getAllTags(): Promise<string[]> {
    return this.articleRepository.getAllTags();
  }
}

export const articleService = new ArticleService(articleRepository);
