import type { Request, Response, NextFunction } from "express";

//Method to standardize API responses
function sendApiResponse(response: Response, httpCode: number = 200, message?: string | null, data?: object | null) {
    if (response == null)
        throw new Error("Please specify Express Response.");

    return response.status(httpCode).send({ message: message, data: data });
}
/**
 * Method to standardize file responses
 * @param response 
 * @param filePath Absolute file path. Use `path.resolve()` to get relative file path.
 */
function sendFileResponse(response: Response, filePath: string) {
    return response.sendFile(filePath);
}

// Method to standardize buffer responses
function sendBufferResponse(response: Response, buffer: Buffer) {
    return response.send(buffer);
}

export default {
    sendApiResponse, 
    sendFileResponse,
    sendBufferResponse
}