import { Router } from "express";
import { articleController } from "./articles.controller";
import { protect, optionalAuth } from "../auth/auth.middleware";

const router = Router();

router
  .route("/")
  .get(articleController.getAllArticles)
  .post(protect, articleController.createArticle);

router
  .route("/slug/:slug")
  .get(optionalAuth, articleController.getArticleBySlug)
  .delete(protect, articleController.deleteArticle);

router.get("/my/articles", protect, articleController.getMyArticles);
router.get("/author/:authorId", articleController.getArticlesByAuthor);
router.get("/featured", articleController.getFeaturedArticles);
router.get("/search", articleController.searchArticles);
router.get("/tags", articleController.getAllTags);

router.route("/:id").patch(
  (req, res, next) => {
    console.log(`PATCH request received for article ID: ${req.params.id}`);
    console.log("Request method:", req.method);
    console.log(
      "Request body:",
      JSON.stringify(req.body).substring(0, 100) + "..."
    );
    next();
  },
  protect,
  articleController.updateArticle
);

export const articleRoutes = router;
