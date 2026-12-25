import "express-session";

declare module "express-session" {
    interface SessionData {
        languageId?: string;
        accountId?: string;
        authenticationId?: string;
        oauthState?: string;
    }
}