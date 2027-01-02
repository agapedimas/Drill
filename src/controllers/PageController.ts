import path from "path";
import fs from "fs";
import { fileURLToPath } from "node:url";

import type { Request, Response, NextFunction, RequestHandler } from "express";
import LanguageUtil from "../utils/LanguageUtil.ts";
import AppConfiguration from "../configurations/AppConfiguration.ts";
import Bindable from "../commons/Bindable.ts";

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));

export default class PageController extends Bindable {
    constructor() {
        super();
    }
    
    private renderPage(
        request: Request, response: Response,
        pageName: string, pageType: string, layoutName: string, httpCode: number = 200
    ) {
        const languageId = request.session.languageId;
        
        // Helpers for EJS files
        function getTranslation(key: string): string {
            return LanguageUtil.getTranslation(languageId!, key) || key;
        }
        
        // Allows strings to be formatted on .ejs files
        String.prototype.format = function(...values): string {
            return this.replace(/{(\d+)}/g, function(match: string, index: number): string {
                const value = values[index];
                if (value === undefined || value === null)
                    return match;
                return String(value);
            });
        }

        return response.status(httpCode).render(
            "pages/" + pageType + "/" + pageName,
            {
                layout: "layouts/" + layoutName,
                data: {
                    ...response.locals, 
                    page: {
                        stylesheets: new Set(),
                        scripts: new Set(),
                        translations: new Set()
                    }
                },
                app: AppConfiguration,
                translation: getTranslation,
                pageType: pageType
            }
        )
    }

    /**
     * Create middleware to render a page located inside `./views`.
     * @param pageName EJS filename located inside `./views/pages`.
     * @param pageType Subfolder inside `./views/pages`.
     * @param layoutName Layout filename located inside `./views/layouts`.
     */
    public sendRenderedPage(
        pageName: string, 
        pageType: string = "main", 
        layoutName:string = "main"
    ): RequestHandler {
        const alphanumericRegex = /[A-Za-z0-9-]/;
        const alphanumericPathRegex = /^[A-Za-z0-9-]+(?:\/[A-Za-z0-9-]+)*$/;

        if (alphanumericPathRegex.test(pageName) === false)
            throw new Error("Page name should only contain alphanumeric characters or a valid directory path.");

        if (alphanumericRegex.test(pageType) === false)
            throw new Error("Page type should only contain alphanumeric characters.");

        if (alphanumericRegex.test(layoutName) === false)
            throw new Error("Layout name should only contain alphanumeric characters.");

        const pageViewsFolderPath = path.resolve(moduleDirectory, "../views/pages");
        const pageViewPath = path.resolve(
            pageViewsFolderPath,
            pageType,
            pageName + ".ejs"
        );
        const pageViewPathWithIndex = path.resolve(
            pageViewsFolderPath,
            pageType,
            pageName + "/index" + ".ejs"
        );
        const pageNameWithIndex = pageName + "/index";

        return (request, response, next) => {
            // Check if path/to/file.ejs does not exist
            if (fs.existsSync(pageViewPath) === false) {
                // Check if path/to/file/index.ejs does exist
                if (fs.existsSync(pageViewPathWithIndex) === true) {
                    // Change pageName with index to locate the .ejs file
                    pageName = pageNameWithIndex;
                }
                else {
                    return this.sendErrorPage(404)(request, response, next);
                }
            }
            
            return this.renderPage(request, response, pageName, pageType, layoutName);
        };
    }

    public sendErrorPage(code: number = 500): RequestHandler {
        if ([403, 404, 500].includes(code) == false)
            code = 500;

        return (request, response, next) => {
            return this.renderPage(request, response, String(code), "error", "error", code);
        };
    }
}
