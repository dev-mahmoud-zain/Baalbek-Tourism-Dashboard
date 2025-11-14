import { ArticleStatusEnum } from "../enums";
import { IImage } from "../utils";
import { CategoriesEnum } from "../enums/category.enum";

export interface IArticle {
  title: string;
  image?: IImage;
  content: string;
  category: CategoriesEnum;
  status: ArticleStatusEnum;
  tags?: string[];
  publishedAt?: Date;
  views?: number;


  freezedAt?:Date;
  restoredAt?:Date;

  createdAt: Date;
  updatedAt: Date;
}