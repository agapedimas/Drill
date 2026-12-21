declare module "webp-converter" {
    interface WebpConverter {
        grant_permission(): void;

        dwebp(
            input: string,
            output: string,
            options?: string
        ): Promise<string>;

        cwebp(
            input: string,
            output: string,
            options?: string
        ): Promise<string>;
    }

    const WebpConverter: WebpConverter;

    export default WebpConverter;
}