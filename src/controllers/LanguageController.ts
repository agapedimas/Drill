import Bindable from "../commons/Bindable.ts";
import type { Request, Response, NextFunction } from "express";
import LanguageUtil from "../utils/LanguageUtil.ts";
import ResponseUtil from "../utils/ResponseUtil.ts";

export default class LanguageController extends Bindable {
    constructor() {
        super();
    }
    
    public setLanguage(
        request: Request<{ languageId: string }>,
        response: Response,
        next: NextFunction
    ): Response {
        if (LanguageUtil.SUPPORTED_LANGUAGES.includes(request.params.languageId)) {
            request.session.languageId = request.params.languageId;
            return ResponseUtil.sendApiResponse(res);
        }
        else {
            return ResponseUtil.sendApiResponse(response, 404, "Language is not available.");
        }
    }
}