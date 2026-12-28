import Bindable from "../commons/Bindable.ts";

import type { Request, Response, NextFunction } from "express";
import ResponseUtil from "../utils/ResponseUtil.ts";
import ValidatorUtil from "../utils/ValidatorUtil.ts";

import AuthenticationService from "../services/AuthenticationService.ts";
import AccountService from "../services/AccountService.ts";

export default class AuthenticationMiddleware extends Bindable {
    private authenticationService: AuthenticationService;

    constructor(authenticationService: AuthenticationService) {
        super();
        this.authenticationService = authenticationService;
    }

    public async assignSignInErrorInfo(request: Request, response: Response, next: NextFunction): Promise<void> {
        if (request.session.error) {
            response.locals = { error: request.session.error };
            delete request.session.error;
        }
        return next();
    }
}