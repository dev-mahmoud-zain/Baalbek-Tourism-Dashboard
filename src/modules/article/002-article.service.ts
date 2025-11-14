import { Request, Response } from "express";
import {
  CreateArticleDto,
  GetArticlesDto,
  UpdateArticleDto,
} from "./004-article.dto";
import {
  ApplicationException,
  BadRequestException,
  deleteFolderFromCloudinary,
  deleteImageFromCloudinary,
  NotFoundException,
  successResponse,
  uploadToCloudinary,
} from "../../common/utils";
import { ArticleRepository } from "../../DataBase/repository";
import { ArticleModel } from "../../DataBase/models";
import { articlesFolderPath } from "../../common/cloudinary.folders";
import { Types } from "mongoose";

export class ArticleService {
  articleService = new ArticleRepository(ArticleModel);

  // ====================== Create New Article ======================

  createArticle = async (req: Request, res: Response) => {
    const { title, content, tags, category, attachment }: CreateArticleDto =
      req.body;

    const [article] =
      (await this.articleService.create({
        data: [
          {
            title,
            content,
            category,
            tags: tags ?? [],
          },
        ],
      })) || [];

    if (!article) {
      throw new ApplicationException("Fail To Create Article");
    }

    const image = await uploadToCloudinary(
      attachment as Express.Multer.File,
      `${articlesFolderPath}/${article._id}`
    );

    if (!image) {
      this.articleService.deleteOne({
        _id: article._id,
      });
      throw new ApplicationException("Fail To Create Article");
    }

    article.image = image;

    article.save();

    return successResponse({
      res,
      info: "Article Created Successfully",
      data: { article },
    });
  };

  // ====================== Create New Article ======================

  updateArticle = async (req: Request, res: Response) => {
    const { title, content, tags, category, attachment }: UpdateArticleDto =
      req.body;

    const _id = new Types.ObjectId(req.params.articleId as string);

    const article = await this.articleService.findOne({
      filter: {
        _id,
      },
    });

    if (!article) {
      throw new NotFoundException(`Article With Id : ${_id} Not Exists`);
    }

    article.title = title ?? article.title;
    article.content = content ?? article.content;
    article.category = category ?? article.category;

    if (tags) {
      article.tags = tags;
    }

    if (attachment) {
      const image = await uploadToCloudinary(
        attachment as Express.Multer.File,
        `${articlesFolderPath}/${article._id}`
      );

      deleteImageFromCloudinary(article.image?.public_id as string);

      article.image = image;
    }

    article.save()

    return successResponse({
      res,
      data:article,
      info: "Article Updated Successfully",
    });
  };

  // ====================== Get Article By Id ======================

  getArticleById = async (req: Request, res: Response) => {
    const _id = new Types.ObjectId(req.params.articleId);

    const article = await this.articleService.findOne({
      filter: {
        _id,
        freezedAt: { $exists: false },
      },
    });

    if (!article) {
      throw new NotFoundException(`Article With Id : ${_id} Not Exists`);
    }

    return successResponse({
      res,
      data: { article },
    });
  };

  // ====================== Freeze Article  ======================

  freezeArticle = async (req: Request, res: Response) => {
    const _id = new Types.ObjectId(req.params.articleId);

    if (
      !(await this.articleService.findOneAndUpdate({
        filter: {
          _id,
          freezedAt: { $exists: false },
        },
        updateData: {
          freezedAt: new Date(),
        },
      }))
    ) {
      throw new BadRequestException(
        `Fail To Freeze Article , It May Not Exists Or Already Freezed`
      );
    }

    return successResponse({
      res,
      info: "Article Freezed Successfully",
    });
  };

  // ====================== Restore Article  ======================

  restoreArticle = async (req: Request, res: Response) => {
    const _id = new Types.ObjectId(req.params.articleId);

    if (
      !(await this.articleService.findOneAndUpdate({
        filter: {
          _id,
          freezedAt: { $exists: true },
        },
        updateData: {
          $unset: { freezedAt: 1 },
          $set: { restoredAt: new Date() },
        },
      }))
    ) {
      throw new BadRequestException(
        `Fail To Restore Article , It May Not Exists Or Not Freezed`
      );
    }

    return successResponse({
      res,
      info: "Article Restored Successfully",
    });
  };

  // ====================== Delete Article  ======================

  deleteArticle = async (req: Request, res: Response) => {
    const _id = new Types.ObjectId(req.params.articleId);

    const article = await this.articleService.findOneAndDelete({
      filter: {
        _id,
      },
    });

    if (!article) {
      throw new NotFoundException(`Article Not Exists`);
    }

    deleteFolderFromCloudinary(`${articlesFolderPath}/${article._id}`);

    return successResponse({
      res,
      info: "Article Deleted Successfully",
    });
  };

  // ====================== Get Articles  ======================

  getArticles = async (req: Request, res: Response) => {
    const { limit, page, searchKey }: GetArticlesDto = req.query;

    const freezed :boolean = req.path === "/freezed" ? true : false


    let filter: any = { freezedAt: { $exists: freezed } };

    if (searchKey) {
      filter = {
        ...filter,
        $or: [
          { title: { $regex: searchKey, $options: "i" } },
          { content: { $regex: searchKey, $options: "i" } },
        ],
      };
    }

    const articles = await this.articleService.find({
      filter,
      page: page ?? 1,
      limit: limit ?? 10,
    });

    return successResponse({
      res,
      data: { articles: articles.data, pagination: articles.pagination },
    });
  };


}