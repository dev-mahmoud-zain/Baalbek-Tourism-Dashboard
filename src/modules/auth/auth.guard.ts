import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { BadRequestException } from "../../common/utils";

export interface AuthRequest extends Request {
  admin?: { adminName: string } | JwtPayload;
}

export function authGuard(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new BadRequestException("Access token is required in the Authorization header.");
  }

  if (!authHeader.startsWith("System ")) {
    throw new BadRequestException("Authorization header must start with 'System ' followed by your access_token.");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token as string,
      process.env.JWT_SECRET as string
    );

    req.admin = decoded as { adminName: string };
    next();
  } catch (err) {
    throw new BadRequestException("Invalid or expired token");
  }
}