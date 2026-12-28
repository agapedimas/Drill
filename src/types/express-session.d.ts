import "express-session";
import AppError from "../commons/AppError";

declare module "express-session" {
    interface SessionData {
        languageId?: string;
        accountId?: string;
        authenticationId?: string;
        oauthState?: string;
        error?: AppError
    }
}