import { Request, Response, NextFunction } from "express";
import { ArticleService, articleService } from "./articles.service";
import { ApiError } from "../../shared/errors/api.error";
import ResponseHandler from "../../shared/response/response.handler";
import { IUserDocument } from "../users/users.model";

export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  public createArticle = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new ApiError(401, "Unauthorized");
      }
      const user = req.user as IUserDocument;
      const newArticle = await this.articleService.createArticle(
        req.body,
        user._id.toString()
      );
      ResponseHandler.success(
        res,
        newArticle,
        "Article created successfully!",
        201
      );
    } catch (error) {
      next(error);
    }
  };

  public getArticleById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const article = await this.articleService.getArticleById(req.params.id);
      ResponseHandler.success(res, article);
    } catch (error) {
      next(error);
    }
  };

  public getArticleBySlug = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user ? (req.user as any)._id?.toString() : undefined;
      const ipAddress =
        req.ip ||
        req.connection.remoteAddress ||
        (req.headers["x-forwarded-for"] as string);
      const article = await this.articleService.getArticleBySlug(
        req.params.slug,
        userId,
        ipAddress
      );
      ResponseHandler.success(res, article);
    } catch (error) {
      next(error);
    }
  };

  public getAllArticles = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { limit = "10", page = "1", includeAll = "false" } = req.query;
      const isAuthenticated = !!req.user;
      const shouldIncludeAll = includeAll === "true" && isAuthenticated;

      const articles = await this.articleService.getAllArticles(
        parseInt(limit as string, 10),
        parseInt(page as string, 10),
        shouldIncludeAll
      );
      ResponseHandler.success(res, articles);
    } catch (error) {
      next(error);
    }
  };

  public getMyArticles = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new ApiError(401, "Unauthorized");
      }
      const user = req.user as IUserDocument;
      const { limit = "10", page = "1" } = req.query;

      const articles = await this.articleService.getArticlesByAuthor(
        user._id.toString(),
        parseInt(limit as string, 10),
        parseInt(page as string, 10)
      );
      ResponseHandler.success(res, articles);
    } catch (error) {
      next(error);
    }
  };

  public getArticlesByAuthor = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { authorId } = req.params;
      const { limit = "10", page = "1" } = req.query;

      const articles = await this.articleService.getPublicArticlesByAuthor(
        authorId,
        parseInt(limit as string, 10),
        parseInt(page as string, 10)
      );
      ResponseHandler.success(res, articles);
    } catch (error) {
      next(error);
    }
  };

  public updateArticle = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = req.user as any;
      if (!user) {
        throw new ApiError(401, "Unauthorized");
      }

      // Get the article first to check ownership (without population for auth)
      const articleForAuth = await this.articleService.getArticleByIdForAuth(
        req.params.id
      );
      if (!articleForAuth) {
        throw new ApiError(404, "Article not found");
      }

      // Check if user is author or admin
      if (
        articleForAuth.author.toString() !== user._id.toString() &&
        user.role !== "admin"
      ) {
        throw new ApiError(
          403,
          "You are not authorized to update this article"
        );
      }

      const updatedArticle = await this.articleService.updateArticle(
        req.params.id,
        req.body
      );
      ResponseHandler.success(res, updatedArticle);
    } catch (error) {
      next(error);
    }
  };

  public deleteArticle = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { slug } = req.params;
      const user = req.user as any;

      if (!user) {
        throw new ApiError(401, "Unauthorized");
      }

      const article = await this.articleService.getArticleBySlugForAuth(slug);

      // Check if user is author or admin
      if (
        article.author.toString() !== user._id.toString() &&
        user.role !== "admin"
      ) {
        throw new ApiError(
          403,
          "You are not authorized to delete this article"
        );
      }

      await this.articleService.deleteArticle(article._id.toString());
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  public getFeaturedArticles = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const articles = await this.articleService.getFeaturedArticles();
      ResponseHandler.success(
        res,
        articles,
        `Retrieved ${articles.length} featured articles`
      );
    } catch (error) {
      next(error);
    }
  };

  public searchArticles = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { q, tags, page = 1, limit = 10 } = req.query;
      const query = q as string;
      const tagFilters = tags ? (tags as string).split(",") : [];
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const result = await this.articleService.searchArticles(
        query,
        tagFilters,
        pageNum,
        limitNum
      );

      ResponseHandler.success(res, result, `Found ${result.total} articles`);
    } catch (error) {
      next(error);
    }
  };

  public getAllTags = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const tags = await this.articleService.getAllTags();
      ResponseHandler.success(res, tags, `Retrieved ${tags.length} tags`);
    } catch (error) {
      next(error);
    }
  };
}

export const articleController = new ArticleController(articleService);
