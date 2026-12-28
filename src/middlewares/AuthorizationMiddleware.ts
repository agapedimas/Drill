import FileUpload from "express-fileupload";
import type { Request, Response, NextFunction } from "express";
import ValidatorUtil from "../utils/ValidatorUtil.ts";
import AppError from "../commons/AppError.ts";
import Bindable from "../commons/Bindable.ts";

import AccountService from "../services/AccountService.ts";
import type { AccountRole } from "../models/Account.ts";

export default class AuthorizationMiddleware extends Bindable {
    private accountService: AccountService;

    constructor(accountService: AccountService) {
        super();
        this.accountService = accountService;
    }

    private async accessAs(roleNames: AccountRole[], request: Request, response: Response, next: NextFunction): Promise<void> {
        const accountId = request.session.accountId;

        if (accountId == null)
            throw new AppError(403, "FORBIDDEN");

        const accountRole = await this.accountService.getRole(accountId);
        
        if (accountRole == null || roleNames.includes(accountRole) === false)
            throw new AppError(403, "FORBIDDEN");
        
        return next();
    }

    private async viewAs(roleNames: AccountRole[], request: Request, response: Response, next: NextFunction): Promise<void> {
        const accountId = request.session.accountId;

        if (accountId == null)
            return response.redirect("/signin");
        
        
        const accountRole = await this.accountService.getRole(accountId);

        if (accountRole == null || roleNames.includes(accountRole) === false)
            return response.redirect("/signin");
        
        return next();
    }
    
    public async accessAsAdmin(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.accessAs(["admin"], request, response, next);
    }

    public async viewAsAdmin(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.viewAs(["admin"], request, response, next);
    }

    public async accessAsAdminOrEditor(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.accessAs(["admin", "editor"], request, response, next);
    }

    public async viewAsAdminOrEditor(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.viewAs(["admin", "editor"], request, response, next);
    }

    public async accessAsEditor(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.accessAs(["editor"], request, response, next);
    }

    public async viewAsEditor(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.viewAs(["editor"], request, response, next);
    }

    public async accessAsMember(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.accessAs(["member"], request, response, next);
    }

    public async viewAsMember(request: Request, response: Response, next: NextFunction): Promise<void> {
        return this.viewAs(["member"], request, response, next);
    }

    public async redirectToMemberDashboard(request: Request, response: Response, next: NextFunction): Promise<void> {
        return response.redirect("/home");
    }

    public async redirectToAdminDashboard(request: Request, response: Response, next: NextFunction): Promise<void> {
        return response.redirect("/admin/home");
    }
}