import { z } from "zod";
import { fileValidation, generalFields } from "../../common";
import { CategoriesEnum } from "../../common/enums/category.enum";

export const CreateArticle = {
  body: z.strictObject({
    title: z.string().min(3).max(300),

    attachment: generalFields.file(fileValidation.image),

    content: z.string().min(3).max(50000),

    category: z.enum(CategoriesEnum),

    tags: z.array(z.string().min(3).max(300)).optional(),
  }),
};

export const GetArticles = {
  query: z.strictObject({
    limit: z.coerce.number().positive().min(1).max(200).optional(),
    page: z.coerce.number().positive().min(1).max(50).optional(),
    searchKey: z.string().optional(),
  }),
};

export const GetArticleById = {
  params: z.strictObject({
    articleId: generalFields.id,
  }),
};

export const UpdateArticle = {
  params: GetArticleById.params.extend({}),

  body: CreateArticle.body.partial().superRefine((data, context) => {
    if (Object.keys(data).length === 0) {
      context.addIssue({
        code: "custom",
        message: "Updated data is required",
      });
    }
  }),
};

export const FreezeArticle = {
  params: GetArticleById.params.extend({}),
};

export const RestoreArticle = {
  params: GetArticleById.params.extend({}),
};

export const DeleteArticle = {
  params: GetArticleById.params.extend({}),
};