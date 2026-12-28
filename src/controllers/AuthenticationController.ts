import Bindable from "../commons/Bindable.ts";
import { randomBytes } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import GoogleConfiguration from "../configurations/GoogleConfiguration.ts";
import ResponseUtil from "../utils/ResponseUtil.ts";

import type AuthenticationService from "../services/AuthenticationService.ts";
import type AccountService from "../services/AccountService.ts";
import type GoogleAuthenticationService from "../services/GoogleAuthenticationService.ts";
import AppError from "../commons/AppError.ts";
import type { GoogleAccount } from "../services/GoogleAuthenticationService.ts";

export default class AuthenticationController extends Bindable {
    private authenticationService: AuthenticationService;
    private accountService: AccountService;
    private googleAuthenticationService: GoogleAuthenticationService;

    constructor(
        authenticationService: AuthenticationService,
        accountService: AccountService,
        googleAuthenticationService: GoogleAuthenticationService
    ) {
        super();
        this.authenticationService = authenticationService;
        this.accountService = accountService;
        this.googleAuthenticationService = googleAuthenticationService;
    }

    
    public async signInWithGoogle(request: Request, response: Response): Promise<void> {
        const state = randomBytes(32).toString("hex");
        request.session.oauthState = state;

        const authorizationUrl =
            GoogleConfiguration.client.generateAuthUrl({
                access_type: "online",
                scope: GoogleConfiguration.scopes,
                state
            });

        response.redirect(authorizationUrl);
    };

    public async callbackFromGoogle(request: Request, response: Response, next: NextFunction): Promise<void> {
        const { code, state, error } = request.query;

        try {
            if (error || typeof code !== "string" || typeof state !== "string")
                throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED", "authentication.errors.something_went_wrong");

            if (state !== request.session.oauthState)
                throw new AppError(400, "AUTHENTICATION_SIGNIN_INVALID", "authentication.errors.invalid_authentication");

            delete request.session.oauthState;
            
            const googleAccount: GoogleAccount = await this.googleAuthenticationService.authenticate(code);
            let account = await this.accountService.findByGoogleId(googleAccount.id);

            // Sign in
            if (account) {
                await this.accountService.update(
                    account.id,
                    googleAccount.id, 
                    googleAccount.email,
                    googleAccount.name ?? "User",
                    googleAccount.pictureUrl ?? null);

                const authenticationId = await this.authenticationService.add(account!.id, request.ip);
                
                if (authenticationId) {
                    request.session.authenticationId = String(authenticationId);
                    request.session.accountId = String(account.id);
                    // If success, redirect to home page
                    if (account.role == "admin")
                        return response.redirect("/admin");
                    else
                        return response.redirect("/");
                }
                else {
                    throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED", "authentication.errors.something_went_wrong");
                }
            }
            // Sign up
            else {
                const newAccountId = await this.accountService.add(
                    googleAccount.id, 
                    googleAccount.email,
                    googleAccount.name ?? "User",
                    googleAccount.pictureUrl ?? null,
                    "member");

                if (newAccountId) {
                    // If success, sign them in
                    const authenticationId = await this.authenticationService.add(newAccountId, request.ip);
                    
                    if (authenticationId) {
                        request.session.authenticationId = String(authenticationId);
                        request.session.accountId = String(newAccountId);
                        // If success, redirect to home page
                        return response.redirect("/");
                    }
                    else {
                        throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED", "authentication.errors.something_went_wrong");
                    }
                }
                else {
                    throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED", "authentication.errors.something_went_wrong");
                }
            }
        }
        catch (error) {
            console.error("Google authentication error:", error);

            if (error instanceof AppError)
                request.session.error = error;
            else
                request.session.error = new AppError(500, "AUTHENTICATION_SIGNIN_FAILED", "authentication.errors.something_went_wrong");

            return response.redirect("/signin/");
        }
    };
    
    async signOut(request: Request, response: Response, next: NextFunction): Promise<void> {
        if (request.session.authenticationId) {
            await this.authenticationService.removeByAuthenticationId(Number(request.session.authenticationId));
            delete request.session.authenticationId;
        }

        delete request.session.accountId;
        return response.redirect("/");
    }
}