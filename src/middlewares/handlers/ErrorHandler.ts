import Bindable from "../../commons/Bindable.ts";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import AppError from "../../commons/AppError.ts";
import LanguageUtil from "../../utils/LanguageUtil.ts";
import ResponseUtil from "../../utils/ResponseUtil.ts";
import type PageController from "../../controllers/PageController.ts";

export default class ErrorHandler extends Bindable {
    private pageController: PageController;

    constructor(pageController: PageController) {
        super();
        this.pageController = pageController;
    }

    public handle(error: any, request: Request, response: Response, next: NextFunction): Response | void {
        let statusCode = 500;
        let errorCode = "INTERNAL_SERVER_ERROR";
        let messageDictionary = null;
        
        if (error instanceof AppError) {
            statusCode = error.statusCode;
            errorCode = error.errorCode;
            messageDictionary = error.messageDictionary;
        }
        else {
            console.error(error);
        }
        
        const languageId = request.session.languageId;
        
        if (request.path.startsWith("/api/") || request.path == "/api") {
            let message: string | null = null;
            
            if (messageDictionary)
                message = LanguageUtil.getTranslation(languageId!, messageDictionary);

            ResponseUtil.sendApiResponse(response, statusCode, message, { errorCode: errorCode });
        }
        else {
            this.pageController.sendErrorPage(statusCode)(request, response, next);
        }

    }
}