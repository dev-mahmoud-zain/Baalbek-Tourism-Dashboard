import { Router } from "express";
import { ArticleService } from "./002-article.service";
import {
  cloudFileUpload,
  fileValidation,
  StorageEnum,
  validationMiddleware,
} from "../../common";
import * as validation from "./003.article.validation";

const service = new ArticleService();

export const ArticleRouter = Router();

// ====================== Create New Article ======================
ArticleRouter.post(
  "/create",
  cloudFileUpload({
    validation: fileValidation.image,
    storageApproach: StorageEnum.memory,
  }).single("attachment"),
  validationMiddleware(validation.CreateArticle),
  service.createArticle
);

// ====================== Update Article ======================
ArticleRouter.patch(
  "/update/:articleId",
  cloudFileUpload({
    validation: fileValidation.image,
    storageApproach: StorageEnum.memory,
  }).single("attachment"),
  validationMiddleware(validation.UpdateArticle),
  service.updateArticle
);

// ====================== Freeze Article  ======================

ArticleRouter.delete(
  "/freeze/:articleId",
  validationMiddleware(validation.FreezeArticle),
  service.freezeArticle
);

// ====================== Restore Article  ======================

ArticleRouter.patch(
  "/restore/:articleId",
  validationMiddleware(validation.RestoreArticle),
  service.restoreArticle
);

// ====================== Delete Article  ======================

ArticleRouter.delete(
  "/delete/:articleId",
  validationMiddleware(validation.DeleteArticle),
  service.deleteArticle
);

// ====================== Get Freezed Articles  ======================

ArticleRouter.get(
  "/freezed",
  validationMiddleware(validation.GetArticles),
  service.getArticles
);

// ====================== Get All Articles  ======================

ArticleRouter.get(
  "",
  validationMiddleware(validation.GetArticles),
  service.getArticles
);

// ====================== Get Article By Id ======================

ArticleRouter.get(
  "/:articleId",
  validationMiddleware(validation.GetArticleById),
  service.getArticleById
);