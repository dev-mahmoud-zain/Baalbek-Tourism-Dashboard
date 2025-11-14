import { Request, Router, Response } from "express";
import { BadRequestException, successResponse } from "../../common/utils";
import jwt from "jsonwebtoken";

export const AuthRouter = Router();

interface AdminAuth {
  adminName: string;
  password: string;
}

AuthRouter.post("/login", (req: Request, res: Response) => {
  const admins: AdminAuth[] = JSON.parse(process.env.ADMINS || "[]");

  const { adminName, password } = req.body;

  const admin = admins.find(
    (a) => a.adminName === adminName && a.password === password
  );

  if (!admin) {
    throw new BadRequestException("Invalid Login Data");
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) throw new Error("JWT_SECRET is not defined");

  const access_token = jwt.sign(
    { adminName: admin.adminName },
    JWT_SECRET as string, 
    { expiresIn: "7d" } 
  );

  if(!access_token){
    throw new BadRequestException("Fail To Generate access_token");
  }

  return successResponse({
    res,
    info:"Logged In Successfully",
    data:{access_token}
  })

});