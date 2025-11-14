import { Response } from "express";

export const successResponse = (
    {
        res,
        statusCode = 200,
        message = "Done",
        info,
        data
    }
        : {
            res: Response
            statusCode?: number,
            message?: string,
            info?: string | object
            data?:any ,

        }): Response => {

    return res.status(statusCode).json({
        message,
        info,
        statusCode,
        data
    })

}