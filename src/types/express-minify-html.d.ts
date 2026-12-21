declare module "html-minifier" {
    export interface Options {
        removeComments?: boolean;
        collapseWhitespace?: boolean;
        collapseBooleanAttributes?: boolean;
        removeAttributeQuotes?: boolean;
        removeEmptyAttributes?: boolean;
        [key: string]: unknown;
    }

    export function minify(
        html: string,
        options?: Options
    ): string;
}