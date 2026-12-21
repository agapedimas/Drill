export default class AppError extends Error {
    public readonly statusCode: number;
    public readonly errorCode: string;
    public readonly messageDictionary?: string;

    constructor(statusCode: number, errorCode: string, messageDictionary?: string) {
        super(errorCode);

        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.messageDictionary = messageDictionary;

        this.name = "AppError";
    }
}