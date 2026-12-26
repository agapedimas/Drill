import type { Request, Response, NextFunction } from "express";
import FileUpload from "express-fileupload";
import ResponseUtil from "../utils/ResponseUtil.ts";

import type AccountService from "../services/AccountService.ts";
import AppError from "../commons/AppError.ts";
import Bindable from "../commons/Bindable.ts";

export default class AccountController extends Bindable {
    private accountService: AccountService;
    
    constructor(accountService: AccountService) {
        super();
        this.accountService = accountService;
    }

    public async getPicture(
        request: Request<{ accountId: string }>, 
        response: Response
    ): Promise<Response | void> {
        const { accountId } = request.params;

        if (accountId == "default") {
            const buffer = await this.accountService.getDefaultPicture();
            // Set cache of profile picture to 1 year
            response.header("Cache-Control", "public, max-age=31536000");
            response.header("Content-Type", "image/webp");
            return ResponseUtil.sendBufferResponse(response, buffer);
        }
        else {
            const pictureUrl = await this.accountService.getPictureUrl(accountId);
            if (pictureUrl) {
                return response.redirect(pictureUrl);
            }
            else {
                // Redirect to default profile picture if not available
                return response.redirect("/pp/default");
            }
        }
    }
}