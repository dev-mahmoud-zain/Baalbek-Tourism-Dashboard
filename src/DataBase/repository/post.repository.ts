import { Model } from "mongoose";
import { IArticle } from "../../common"; 
import { DataBaseRepository } from "./database.repository";


export class ArticleRepository extends DataBaseRepository<IArticle> {

    constructor(protected override readonly model: Model<IArticle>) {
        super(model)
    }

}