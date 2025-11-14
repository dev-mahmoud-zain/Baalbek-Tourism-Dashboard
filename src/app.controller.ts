import express from "express";
import type { Request, Response } from "express";

import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

// Setup Env Config
import { resolve } from "node:path";
import { config } from "dotenv";
config({ path: resolve("./config/.env") });

import morgan from "morgan";
import connectToDataBase from "./DataBase/DB_Connection";
import { ArticleRouter } from "./modules/article";
import { globalErrorHandler } from "./common/utils";
import { authGuard, AuthRouter } from "./modules/auth";


// App Start Point
export default async function bootstrap(): Promise<void> {
  const app = express();
  const port: Number | String = process.env.PORT || 3000;

  // Third Party MiddleWares
  const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 2000,
    message: { error: "Too Many Requests , Try Again Later" },
    statusCode: 429,
  });
  app.set("trust proxy", 1);

  //   app.use(
  //     cors({
  //       origin: ["http://localhost:4200"],
  //       credentials: true,
  //     })
  //   );

  app.use(helmet());
  app.use(express.json());
  app.use(limiter);
  app.use(morgan("dev"));

  // DataBase
  await connectToDataBase();

  // Application Routing

  // Main Router
  app.get("/", (req: Request, res: Response): Response => {
    res.set("Cache-Control", "no-store");
    return res.status(200).json({
      message: "Welcome to Baalbek Tourism BackEnd API",
      info: "Baalbek Tourism is your guide to exploring the ancient wonders of Baalbek, from the majestic Roman temples to the rich cultural heritage of the region. Discover history, culture, and experiences all in one place.",
      about: "This API was created by Dev: Adham Zain © 2025",
    });
  });

  // Authentication Router


    app.use("/auth",AuthRouter)

    app.use(authGuard);


  app.use("/articles",ArticleRouter)


  // Global Error Handler

  app.use(globalErrorHandler);

  // 404 Router
  app.all("{*dummy}", (req: Request, res: Response) => {
    res.status(404).json({
      message: "Page Not Found",
      info: "Place Check Your Method And URL Path",
      method: req.method,
      path: req.path,
    });
  });

   app.listen(port, () => {
    console.log("===================================");
    console.log(`Baalbek App Is Ruining Success on Port :: ${port}`);
    console.log("===================================");
  });

};