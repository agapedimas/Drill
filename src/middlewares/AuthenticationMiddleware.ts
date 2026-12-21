import Bindable from "../commons/Bindable.ts";

import type { Request, Response, NextFunction } from "express";
import ResponseUtil from "../utils/ResponseUtil.ts";
import ValidatorUtil from "../utils/ValidatorUtil.ts";

import AuthenticationService from "../services/AuthenticationService.ts";

export default class AuthenticationMiddleware extends Bindable {
    private authenticationService: AuthenticationService;

    constructor(authenticationService: AuthenticationService) {
        super();
        this.authenticationService = authenticationService;
    }

    public async needAuthAndRedirect(request: Request, response: Response, next: NextFunction): Promise<Response | void> {
        const authenticationId: string | undefined = request.session.authenticationId;
        // Check if user already signed in
        if (await this.authenticationService.isSignedIn(Number(authenticationId)) == true) {
            return response.redirect("/admin");
        }
        // Continue to Sign In / Sign Up page
        else {
            return next();
        }
    }
}