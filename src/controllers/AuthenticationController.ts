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

    public async callbackFromGoogle(request: Request, response: Response): Promise<void> {
        const { code, state, error } = request.query;

        if (error || typeof code !== "string" || typeof state !== "string")
            return response.redirect("/signin?error=google_auth_failed");

        if (state !== request.session.oauthState)
            throw new AppError(403, "AUTHENTICATION_OAUTH_STATE_INVALID");

        delete request.session.oauthState;

        try {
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
                    return response.redirect("/admin");
                }
                else {
                    throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED");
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
                        return response.redirect("/admin");
                    }
                    else {
                        throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED");
                    }
                }
                else {
                    throw new AppError(500, "AUTHENTICATION_SIGNUP_FAILED");
                }
            }
        }
        catch (error) {
            console.error("Google authentication error:", error);
            return response.redirect("/signin?error=google_auth_failed");
        }
    };
    
    async signOut(request: Request, response: Response, next: NextFunction): Promise<void> {
        if (request.session.authenticationId) {
            await this.authenticationService.removeByAuthenticationId(Number(request.session.authenticationId));
            delete request.session.authenticationId;
        }

        delete request.session.accountId;
        return response.redirect("/signin");
    }
}