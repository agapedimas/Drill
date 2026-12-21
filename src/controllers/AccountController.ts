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
        request: Request<{ accountId: string, pictureId: string }>, 
        response: Response
    ): Promise<Response | void> {
        const { accountId, pictureId } = request.params;
        const buffer = await this.accountService.getPicture(accountId, pictureId);

        if (buffer) {
            // Set cache of profile picture to 1 year, because it can be refreshed with 'pictureId'
            response.header("Cache-Control", "public, max-age=31536000");
            response.header("Content-Type", "image/webp");
            return ResponseUtil.sendBufferResponse(response, buffer);
        }
        else {
            // Redirect to default profile picture if not available
            return response.redirect("/pp/default");
        }
    }

    public async setPicture(
        request: Request<{ accountId: string }>, 
        response: Response
    ): Promise<Response> {
        const { accountId } = request.params;

        type NewType = FileUpload.UploadedFile;

        const file: NewType = request.files?.file as FileUpload.UploadedFile;
        const buffer: Buffer | null = file?.data;

        if (buffer) {
            const newPictureId: string = await this.accountService.setPicture(accountId, buffer);
            
            if (newPictureId)
                return ResponseUtil.sendApiResponse(response, 200, null, { pictureId: newPictureId });
            else
                throw new AppError(500, "ACCOUNT_SET_PICTURE_FAILED");
        }
        else {
            return ResponseUtil.sendApiResponse(response, 200);
        }
    }

    public async removePicture(
        request: Request<{ accountId: string }>, 
        response: Response
    ): Promise<Response> {
        const { accountId } = request.params;
        const isSuccess: boolean = await this.accountService.removePicture(accountId);
        
        if (isSuccess)
            return ResponseUtil.sendApiResponse(response, 200);
        else
            throw new AppError(500, "ACCOUNT_REMOVE_PICTURE_FAILED");
    }
}