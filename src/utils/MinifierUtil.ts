import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "path";

import Configurations from "../configurations";
const MINIFY_CONFIG = Configurations.get("minify");

import HtmlMinifier from "html-minifier";
import CleanCSS from "clean-css";
import UglifyJS from "uglify-js";

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const cacheFolderPath = path.resolve(moduleDirectory, "../../caches");

/**
 * Minify HTML
 * @param { string } filePath 
 * @param { string? } cacheName Provide if caching is preferred. Supports directories such as "/utils/forms.min.js"
 * @returns { Promise<string?> }
 */
function minifyHtml(filePath: string, cacheName?: string): Promise<string | null> {
    return new Promise(function(resolve) {
        if (cacheName) {
            const cachedFile = getFromCache(cacheName);
            if (cachedFile)
                return resolve(cachedFile);
        }

        let input;
        if (fs.existsSync(filePath))
            input = fs.readFileSync(filePath, { encoding: "utf-8" });
        else
            return resolve();
    
        const output = HtmlMinifier.minify(input, MINIFY_CONFIG.htmlOptions);
        resolve(output);

        if (cacheName)
            saveToCache(cacheName, output);
    });
}

const _cleanCss = new CleanCSS(MINIFY_CONFIG.cssOptions);
/**
 * Minify CSS
 * @param { string } filePath 
 * @param { string? } cacheName Provide if caching is preferred. Supports directories such as "/utils/forms.min.js"
 * @returns { Promise<string?> }
 */
function minifyCss(filePath: string, cacheName?: string): Promise<string | null> {
    return new Promise(async function(resolve) {
        if (cacheName) {
            const cachedFile = getFromCache(cacheName);
            if (cachedFile)
                return resolve(cachedFile);
        }

        let input;
        if (fs.existsSync(filePath))
            input = fs.readFileSync(filePath, { encoding: "utf-8" });
        else
            return resolve();
    
        const output = await _cleanCss.minify(input);

        if (output.errors?.length) {
            console.error(output.errors);
            return resolve(input);
        }
        else {
            resolve(output.styles);
            if (cacheName)
                saveToCache(cacheName, output.styles);
        }
    });
}

/**
 * Minify JS
 * @param { string } filePath 
 * @param { string? } cacheName Provide if caching is preferred. Supports directories such as "/utils/forms.min.js".
 * @returns { Promise<string?> }
 */
function minifyJs(filePath: string, cacheName?: string): Promise<string | null> {
    return new Promise(function(resolve) {
        if (cacheName) {
            const cachedFile = getFromCache(cacheName);
            if (cachedFile)
                return resolve(cachedFile);
        }

        let input;
        if (fs.existsSync(filePath))
            input = fs.readFileSync(filePath, { encoding: "utf-8" });
        else
            return resolve();
    
        const output = UglifyJS.minify(input, MINIFY_CONFIG.jsOptions);

        if (output.error) {
            console.error(output.error);
            return resolve(input);
        }
        else {
            resolve(output.code);
            if (cacheName)
                saveToCache(cacheName, output.code);
        }
    });
}

/**
 * Get minified file from cache if exists
 * @param { string } cacheName Supports directories such as "/utils/forms.min.js"
 * @returns { string? }
 */
function getFromCache(cacheName: string): string | null {
    const cacheFilePath = cacheFolderPath + "/" + cacheName;

    if (fs.existsSync(cacheFilePath))
        return fs.readFileSync(cacheFilePath, { encoding: "utf-8" });
}

/**
 * Save to cache
 * @param { string } cacheName Supports directories such as "/utils/forms.min.js"
 * @param { string } minified
 * @returns { void }
 */
function saveToCache(cacheName: string, minified: string): void {
    let cacheFolderPathWithDirectories = cacheFolderPath;
    // Check if cache includes directories
    if (cacheName.includes("/")) {
        const directories = cacheName.split("/").filter(Boolean);
        cacheName = directories.pop();
        cacheFolderPathWithDirectories += "/" + directories.join("/");
    }

    // Create folder if path with directories does not exist
    if (fs.existsSync(cacheFolderPathWithDirectories) === false)
        fs.mkdirSync(cacheFolderPathWithDirectories, { recursive: true });

    const cacheFilePath = cacheFolderPathWithDirectories + "/" + cacheName;
    fs.writeFileSync(cacheFilePath, minified, { encoding: "utf-8" });
}

export default {
    minifyHtml,
    minifyCss,
    minifyJs
}
