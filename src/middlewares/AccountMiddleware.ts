import FileUpload from "express-fileupload";
import type { Request, Response, NextFunction } from "express";
import ValidatorUtil from "../utils/ValidatorUtil.ts";
import AppError from "../commons/AppError.ts";
import Bindable from "../commons/Bindable.ts";

import AccountService from "../services/AccountService.ts";

export default class AccountMiddleware extends Bindable {
    private accountService: AccountService;

    constructor(accountService: AccountService) {
        super();
        this.accountService = accountService;
    }
    
    public async checkRequiredFields(
        request: Request<{ accountId: string }>, 
        response: Response, 
        next: NextFunction
    ): Promise<Response | void> {
        const { accountId } = request.params;
        const { email, fullname, password } = request.body;

        if (ValidatorUtil.areFieldsEmpty(email, fullname, password) === true)
            throw new AppError(400, "ACCOUNT_REQUIRED_FIELDS");

        return next();
    }

    public async checkValidity(
        request: Request<{ accountId: string, pictureId?: string }>, 
        response: Response, 
        next: NextFunction
    ): Promise<Response | void> {
        const { accountId } = request.params;
        const { email, fullname, password } = request.body;

        const file: FileUpload.UploadedFile = request.files?.file as FileUpload.UploadedFile;
        const buffer: Buffer | null = file?.data;

        if (email) {
            const validationResult = ValidatorUtil.checkEmailValidity(email.trim());
            
            if (validationResult == "INVALID")
                throw new AppError(400, "ACCOUNT_EMAIL_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "ACCOUNT_EMAIL_TOO_LONG");
            
            request.body.email = email.trim();
        }
        if (fullname) {
            const validationResult = ValidatorUtil.checkEntityNameValidity(fullname.trim());
            
            if (validationResult == "INVALID")
                throw new AppError(400, "ACCOUNT_FULLNAME_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "ACCOUNT_FULLNAME_TOO_LONG");

            if (validationResult == "TOO_SHORT")
                throw new AppError(400, "ACCOUNT_FULLNAME_TOO_SHORT");

            request.body.fullname = fullname.trim();
        }
        if (password) {
            const validationResult = ValidatorUtil.checkPasswordValidity(password);
            
            if (validationResult == "INVALID")
                throw new AppError(400, "ACCOUNT_PASSWORD_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "ACCOUNT_PASSWORD_TOO_LONG");

            if (validationResult == "TOO_SHORT")
                throw new AppError(400, "ACCOUNT_PASSWORD_TOO_SHORT");
        }
        if (buffer) {
            const validationResult = await ValidatorUtil.checkImageFileValidityAsync(buffer);
            
            if (validationResult == "NOT_SUPPORTED")
                throw new AppError(400, "ACCOUNT_PICTURE_NOT_SUPPORTED");

            if (validationResult == "TOO_BIG")
                throw new AppError(400, "ACCOUNT_PICTURE_TOO_BIG");
        }
        
        return next();
    }

    public async checkAccess(
        request: Request<{ accountId: string }>, 
        response: Response, 
        next: NextFunction
    ): Promise<Response | void> {
        const { accountId } = request.params;
        const { email, fullname, password } = request.body;

        // Users are not allowed to modify other user's info
        if (request.session.accountId !== accountId) {
            throw new AppError(403, "ACCOUNT_NO_WRITE_ACCESS");
        }

        return next();
    }

    public async assignAccountInfo(request: Request, response: Response, next: NextFunction) {
        const accountId: string | undefined = request.session.accountId;
        let account;

        if (accountId) {
            account = await this.accountService.findByAccountId(accountId);
        }
        else {
            account = null;
        }

        response.locals = { account: account };
        return next();
    }
}