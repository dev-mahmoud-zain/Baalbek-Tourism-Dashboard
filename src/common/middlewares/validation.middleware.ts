import type { NextFunction, Request, Response } from "express"
import { z, type ZodError, type ZodType } from "zod";
import { BadRequestException } from "../utils/response/error.response";
import mongoose from "mongoose";


type KeyReqType = keyof Request;
type SchemaType = Partial<Record<KeyReqType, ZodType>>;
type validationErrorsType = Array<{
    key: KeyReqType,
    issues: Array<{
        path: (string | number | symbol | undefined)[],
        message: string
    }>;
}>

declare module "express-serve-static-core" {
  interface Request {
    file?: Express.Multer.File;
    files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
  }
}


export const validationMiddleware = (schema: SchemaType) => {
    return (req: Request, res: Response, next: NextFunction): NextFunction => {

        const validationErrors: validationErrorsType = [];

        for (const key of Object.keys(schema) as KeyReqType[]) {

            if (!schema[key]) continue;

            if (req.file) {
                req.body.attachment = req.file;
            }

            if (req.files) {
                req.body.attachments = req.files;
            }

            const validationResult = schema[key].safeParse(req[key]);

            if (!validationResult.success) {
                const errors = validationResult.error as ZodError;

                validationErrors.push({
                    key,
                    issues: errors.issues.map(issue => {
                        return {
                            path: issue.path,
                            message: issue.message
                        }
                    })
                })

            }

        }

        if (validationErrors.length) {
            throw new BadRequestException("Validation Error", { validationErrors })
        }

        return next() as unknown as NextFunction
    }
}

export const objectIdSchema = z.preprocess((val) => {
  // لو القيمة String وصالحة كـ ObjectId → رجّع ObjectId فعلي
  if (typeof val === "string" && mongoose.Types.ObjectId.isValid(val)) {
    return new mongoose.Types.ObjectId(val);
  }
  return val; // لو مش String هيسيبها زي ما هي
}, z.instanceof(mongoose.Types.ObjectId, { message: "Invalid ObjectId Format" }));


export const generalFields = {

    id: objectIdSchema,

    file: function (mimetype: string[]) {

        return z.object({
            fieldname: z.string(),
            originalname: z.string(),
            encoding: z.string(),
            mimetype: z.enum(mimetype),
            buffer: z.any().optional(),
            path: z.any().optional(),
            size: z.number()
        }).refine((data) => {
            return data.buffer || data.path;
        }, { error: "Neither Path Or Buffer Is Available", path: ["file"] })

    }
}