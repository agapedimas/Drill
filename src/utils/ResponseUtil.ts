import type { Request, Response, NextFunction } from "express";

//Method to standardize API responses
function sendApiResponse(response: Response, httpCode: number = 200, message?: string | null, data?: object | null): void {
    if (response == null)
        throw new Error("Please specify Express Response.");

    response.status(httpCode).send({ message: message, data: data });
    return; 
}
/**
 * Method to standardize file responses
 * @param response 
 * @param filePath Absolute file path. Use `path.resolve()` to get relative file path.
 */
function sendFileResponse(response: Response, filePath: string): void {
    response.sendFile(filePath);
    return; 
}

// Method to standardize buffer responses
function sendBufferResponse(response: Response, buffer: Buffer): void {
    response.send(buffer);
    return; 
}

export default {
    sendApiResponse, 
    sendFileResponse,
    sendBufferResponse
}