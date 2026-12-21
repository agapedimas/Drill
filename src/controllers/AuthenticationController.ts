import Bindable from "../commons/Bindable.ts";
import type { Request, Response, NextFunction } from "express";
import ResponseUtil from "../utils/ResponseUtil.ts";

import type AuthenticationService from "../services/AuthenticationService.ts";
import type AccountService from "../services/AccountService.ts";
import AppError from "../commons/AppError.ts";

export default class AuthenticationController extends Bindable {
    private authenticationService: AuthenticationService;
    private accountService: AccountService;

    constructor(
        authenticationService: AuthenticationService,
        accountService: AccountService
    ) {
        super();
        this.authenticationService = authenticationService;
        this.accountService = accountService;
    }

    async signIn(request: Request, response: Response, next: NextFunction): Promise<Response> {
        const email = request.body.email;
        const password = request.body.password;
        
        const isValid = await this.accountService.areCredentialsValid(email, password);
    
        if (isValid == true) {
            const account = await this.accountService.findByEmail(email);
            const authenticationId = await this.authenticationService.add(account!.id, request.ip);
            
            if (authenticationId) {
                request.session.authenticationId = String(authenticationId);
                request.session.accountId = String(account!.id);
                // If success, redirect to home page
                return ResponseUtil.sendApiResponse(response, 200, null, { url: "/admin/" });
            }
            else {
                throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED");
            }
        }
        else {
            throw new AppError(401, "AUTHENTICATION_INVALID_CREDENTIALS", "authentication.errors.incorrect_credentials");
        }
    }
    
    async signUp(request: Request, response: Response, next: NextFunction): Promise<Response | void> {
        const email = request.body.email;
        const password = request.body.password;
        const fullname = request.body.fullname;

        const accountId = await this.accountService.add(email, fullname, password, "member");

        // Signs in new account
        if (accountId) {
            return response.redirect("/signin");
        }
        else {
            throw new AppError(500, "AUTHENTICATION_SIGNUP_FAILED");
        }
    }
    
    async signOut(request: Request, response: Response, next: NextFunction): Promise<void> {
        if (request.session.authenticationId) {
            await this.authenticationService.removeByAuthenticationId(Number(request.session.authenticationId));
            delete request.session.authenticationId;
            delete request.session.accountId;
        }
    
        return response.redirect("/signin");
    }
}