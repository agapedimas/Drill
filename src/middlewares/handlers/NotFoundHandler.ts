import type { Request, Response, NextFunction } from "express";
import AppError from "../../commons/AppError.ts";
import Bindable from "../../commons/Bindable.ts";

export default class NotFoundHandler extends Bindable {
    constructor() {
        super();
    }
    public handle(request: Request, response: Response, next: NextFunction): void {
        next(new AppError(404, "PAGE_NOT_FOUND"));
    }
} 