import path from "node:path";
import express from "express";
import bodyParser from "body-parser";
import fileUpload from "express-fileupload";
import session from "express-session";
import MySqlSession from "express-mysql-session";
import layouts from "express-ejs-layouts";
import minifyHtml from "express-minify-html";

import type Database from "./Database.ts";

import AppConfiguration from "./configurations/AppConfiguration.ts";
import MinifierConfiguration from "./configurations/MinifierConfiguration.ts";

import LanguageUtil from "./utils/LanguageUtil.ts";
import UrlUtil from "./utils/UrlUtil.ts";

import PingRoute from "./routes/PingRoute.ts";

import LanguageRoute from "./routes/LanguageRoute.ts";
import LanguageController from "./controllers/LanguageController.ts";

import AuthenticationRepository from "./repositories/AuthenticationRepository.ts";
import AuthenticationService from "./services/AuthenticationService.ts";
import AuthenticationController from "./controllers/AuthenticationController.ts";
import AuthenticationMiddleware from "./middlewares/AuthenticationMiddleware.ts";
import AuthenticationRoute from "./routes/AuthenticationRoute.ts";

import AccountRepository from "./repositories/AccountRepository.ts";
import AccountService from "./services/AccountService.ts";
import AccountController from "./controllers/AccountController.ts";
import AccountMiddleware from "./middlewares/AccountMiddleware.ts";
import AccountRoute from "./routes/AccountRoute.ts";

import AuthorizationMiddleware from "./middlewares/AuthorizationMiddleware.ts";

import PageController from "./controllers/PageController.ts";
import MainRoute from "./routes/MainRoute.ts";

import ErrorHandler from "./middlewares/handlers/ErrorHandler.ts";
import NotFoundHandler from "./middlewares/handlers/NotFoundHandler.ts";

import GoogleAuthenticationService from "./services/GoogleAuthenticationService.ts";

import CourseRepository from "./repositories/CourseRepository.ts";
import CourseService from "./services/CourseService.ts";
import CourseController from "./controllers/CourseController.ts";
import CourseMiddleware from "./middlewares/CourseMiddleware.ts";
import CourseRoute from "./routes/CourseRoute.ts";


export default class Router {
    private readonly database: Database;
    private readonly app: express.Express;

    // Methods for accepting HTTP requests
    public readonly getMapping: express.Application["get"];
    public readonly postMapping: express.Application["post"];
    public readonly putMapping: express.Application["put"];
    public readonly patchMapping: express.Application["patch"];
    public readonly deleteMapping: express.Application["delete"];

    constructor(database: Database) {
        this.database = database;
        this.app = express();

        this.getMapping = this.app.get.bind(this.app);
        this.postMapping = this.app.post.bind(this.app);
        this.putMapping = this.app.put.bind(this.app);
        this.patchMapping = this.app.patch.bind(this.app);
        this.deleteMapping = this.app.delete.bind(this.app);

        this.initializeSessions();
        this.initializeParser();
        this.initializeMinifier();
        this.initializeCaching();
        this.initializeLayouts();
        this.initializePathRefinement();
        this.initializeStaticFiles();
        this.initializeRoutes();

        this.app.listen(AppConfiguration.port, function() {
            console.log("Server for development is ready. Go to http://localhost:" + AppConfiguration.port);
        });
    }

    private initializeSessions(): void {
        const MySqlSessionStore = MySqlSession(session);
        const sessionStore = new MySqlSessionStore({}, this.database.getPool());
        this.app.use(session({
            key: "session_cookie_name",
            secret: process.env.SESSION_KEY ?? "development-session-key",
            saveUninitialized: false,
            cookie: { 
                httpOnly: "auto", 
                secure: "auto", 
                maxAge: 12 * 30 * 24 * 60 * 60 * 1000 
            },
            store: sessionStore,
            resave: false
        }));
    }

    private initializeParser(): void {
        const SIZE_LIMIT = AppConfiguration.maximumRequestSize;
        this.app.use(bodyParser.urlencoded({ limit: SIZE_LIMIT, extended: true }));
        this.app.use(bodyParser.json({ limit: SIZE_LIMIT }));
        this.app.use(fileUpload({
            limits: { fileSize: SIZE_LIMIT },
            abortOnLimit: true
        }));
        this.app.set("trust proxy", true);
        this.app.use(function(request, response, next) {
            if (!request.session.languageId) 
                request.session.languageId = LanguageUtil.SUPPORTED_LANGUAGES[0];
            
            next();
        });

        if (AppConfiguration.throttle.isEnabled) {
            this.app.use(function(request, response, next) {
                setTimeout(next, AppConfiguration.throttle.delayTime ?? 0);
            })
        }
    }

    private initializeMinifier(): void {
        if (MinifierConfiguration.isEnabled) {
            this.app.use(
                minifyHtml({
                    override: true,
                    exception_url: false,
                    htmlMinifier: MinifierConfiguration.htmlOptions
                })
            )
        }
    }

    private initializeCaching(): void {
        this.app.use(function(request, response, next) {
            if (/\.(?:ico|ttf|woff2|png|webp|jpg|jpeg|bmp|svg)$/i.test(request.path)) {
                response.header("Cache-Control", "public, max-age=604800");
            }
            else if (request.query.cache === "false") {
                response.header("Cache-Control", "no-cache, no-store, must-revalidate");
                response.header("Pragma", "no-cache");
                response.header("Expires", "0");
            }
            next();
        });
    }

    private initializeLayouts(): void {
        this.app.set("view engine", "ejs");
        this.app.set("views", path.join(process.cwd(), "src/views"));
        this.app.set("view options", {
            root: path.join(process.cwd(), "src/views")
        });
        this.app.use(layouts);
        this.app.set("layout", "layouts/main");
    }

    private initializePathRefinement(): void {
        this.app.use(function(request, response, next) {
            const refinePathResult = UrlUtil.refinePath(request.path);
            const refinedPath = refinePathResult.refinedPath;
        
            // If the new path needs refresh
            if (refinePathResult.needRefresh == true) {
                // Set cache of redirect to 1 year
                response.header("Cache-Control", "public, max-age=31536000");
                return response.status(301).redirect("/" + refinedPath);
            }

            next();
        })
    }

    private initializeStaticFiles(): void {
        this.app.use(express.static(path.join(process.cwd(), "src/public")));
    }

    private initializeRoutes(): void {
        const pageController = new PageController();

        new PingRoute(this);

        const languageController = new LanguageController();
        
        new LanguageRoute(this, languageController);

        const accountRepository = new AccountRepository(this.database);
        const accountService = new AccountService(accountRepository);
        const accountController = new AccountController(accountService);
        const accountMiddleware = new AccountMiddleware(accountService);

        new AccountRoute(
            this,
            accountController, 
            accountMiddleware);

        const authorizationMiddleware = new AuthorizationMiddleware(accountService);

        const googleAuthenticationService = new GoogleAuthenticationService();
        
        const authenticationRepository = new AuthenticationRepository(this.database);
        const authenticationService = new AuthenticationService(authenticationRepository);
        const authenticationController = new AuthenticationController(authenticationService, accountService, googleAuthenticationService);
        const authenticationMiddleware = new AuthenticationMiddleware(authenticationService);
        
        new AuthenticationRoute(
            this, pageController,
            authenticationController, 
            authenticationMiddleware,
            accountMiddleware);

        const courseRepository = new CourseRepository(this.database);
        const courseService = new CourseService(courseRepository);
        const courseController = new CourseController(courseService);
        const courseMiddleware = new CourseMiddleware(courseService);

        new CourseRoute(
            this, pageController, 
            accountMiddleware, authorizationMiddleware,
            courseController, courseMiddleware);

        new MainRoute(
            this, pageController, 
            accountMiddleware, authorizationMiddleware);

        const notFoundHandler = new NotFoundHandler();
        const errorHandler = new ErrorHandler(pageController);

        this.app.use(notFoundHandler.handle);
        this.app.use(errorHandler.handle);
    }
}