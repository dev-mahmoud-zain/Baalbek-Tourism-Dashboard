import z from "zod";
import * as validation from "./003.article.validation"

export type CreateArticleDto = z.infer<typeof validation.CreateArticle.body>

export type GetArticlesDto = z.infer<typeof validation.GetArticles.query>

export type UpdateArticleDto = z.infer<typeof validation.UpdateArticle.body>

export type GetArticleByIdDto = z.infer<typeof validation.GetArticleById.params>

export type FreezeArticleDto = z.infer<typeof validation.FreezeArticle.params>