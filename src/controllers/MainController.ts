import type { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";

import Language from "../utils/LanguageUtil";
import Configurations from "../configurations";
import URL from "../utils/UrlUtil";
import Minifier from "../utils/MinifierUtil";

import ErrorController from "./ErrorController";

const publicFolderPath = "./src/public/";
const pageViewsFolderPath = "./src/views/pages/";

async function map(request: AppRequest, response: Response, next: NextFunction): Promise<void | Response> {
    const refinePathResult = URL.refinePath(request.path);
    const refinedPath = refinePathResult.refinedPath;

    // If the new path needs refresh
    if (refinePathResult.needRefresh == true)
        return response.redirect("/" + refinedPath);

    const languageId = request.session.languageId;
    const language = (key) => Language.getString(languageId, key) || key;
    const variables = {
        app: Configurations.get("app"),
        session: request.variables
    };

    // Define language alternatives for SEO improvement
    const appHost = Configurations.get("app").host.app;
    
    let hrefLang = "<link rel='alternate' hreflang='x-default' href='" + appHost + "/" + refinedPath + "'>";
    for (const lang of Language.SUPPORTED_LANGUAGES)
        hrefLang += "<link rel='alternate' hreflang='" + lang + "' href='" + appHost + "/" + lang + "/" + refinedPath + "'>";

    Object.assign(variables.session, { hrefLang });

    const extensionName = path.extname(refinedPath);

    // Check if path specifies file extension
    if (extensionName) {
        // Check if file exists
        if (fs.existsSync(publicFolderPath + refinedPath)) {
            const minifyConfig = Configurations.get("minify");
            if (minifyConfig.enabled === true) {
                const minifiedPath = refinedPath.replace(extensionName, ".min" + extensionName);
                if (extensionName === ".js") {
                    const output = await Minifier.minifyJs(publicFolderPath + refinedPath, minifiedPath);
                    
                    response.set("Content-Type", "application/javascript");
                    return response.send(output);
                }
                else if (extensionName === ".css") {
                    const output = await Minifier.minifyCss(publicFolderPath + refinedPath, minifiedPath);
                    
                    response.set("Content-Type", "text/css");
                    return response.send(output);
                }
            }
            return response.sendFile(publicFolderPath + refinedPath, { root: "./" });
        }
        // If file doesn't exist
        else {
            // and it's an image
            if (/(\.png|\.webp|\.jpg|\.bmp|\.jpeg)/g.test(extensionName)) {
                return response.status(404).sendFile("./src/assets/blank.png", { root: "./" });
            }
            else {
                return response.status(404).send();
            }
        }
    }
    else {
        const pageType = getPageType(refinedPath);
        const pageVariables = { language, variables, pageType };
        // Check if file exists
        // Case 1: Views
        if (fs.existsSync(pageViewsFolderPath + refinedPath + ".ejs")) {
            return response.render("pages/" + refinedPath, pageVariables);
        }
        else if (fs.existsSync(pageViewsFolderPath + refinedPath + "/index.ejs")) {
            return response.render("pages/" + refinedPath + "/index.ejs", pageVariables);
        }
        // Case 2: HTML file
        else if (fs.existsSync(publicFolderPath + refinedPath + ".html")) {
            return response.sendFile(publicFolderPath + refinedPath + ".html", { root: "./" });
        }
        else if (fs.existsSync(publicFolderPath + refinedPath + "index.html")) {
            return response.sendFile(publicFolderPath + refinedPath + "/index.html", { root: "./" });
        }
        // Case 3: File doesn't exist
        else {
            return ErrorController.send404ErrorPage(response, pageVariables);
        }
    }
}

type AppRequest = Request & { variables: Record<string, unknown>; contentOnly?: boolean; session: Request["session"] & { languageId?: string } };

/**
 * Get page type based on URL path
 * @param { string } path 
 * @returns { "auth" | "admin" | "main" }
 */
function getPageType(path: string): "auth" | "admin" | "main" {
    if (path.startsWith("signin") || path.startsWith("signup"))
        return "auth";
    else if (path.startsWith("admin"))
        return "admin";
    else
        return "main";
}

export default {
    map
}
