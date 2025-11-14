import { Schema, model, models, HydratedDocument } from "mongoose";
import { ArticleStatusEnum, IArticle } from "../../common";
import { CategoriesEnum } from "../../common/enums/category.enum";


const ImageSchema = new Schema({
  public_id: { type: String, required: true },
  url: { type: String, required: true },
});

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true },
    image: { type: ImageSchema, required: false ,_id:false},
    // author: { type: Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    category: { type: String, enum:CategoriesEnum , required: true },
    status: {
      type: String,
      enum: ArticleStatusEnum,
      required: true,
      default: ArticleStatusEnum.published,
    },
    tags: [{ type: String}  ],
    publishedAt: { type: Date ,default :function(): Date | undefined{
      
      if(this.status === ArticleStatusEnum.published){
        return new Date()
      }
      return undefined
      
    } },
    freezedAt:{ type: Date },
    restoredAt:{ type: Date },
    views: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);


export type HArticleDocument = HydratedDocument<IArticle>;

export const ArticleModel = models.Article || model<IArticle>("Article", ArticleSchema);