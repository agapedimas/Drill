import FileUpload from "express-fileupload";
import type { Request, Response, NextFunction } from "express";
import ValidatorUtil from "../utils/ValidatorUtil.ts";
import AppError from "../commons/AppError.ts";
import Bindable from "../commons/Bindable.ts";

import CourseService from "../services/CourseService.ts";

export default class CourseMiddleware extends Bindable {
    private courseService: CourseService;

    constructor(courseService: CourseService) {
        super();
        this.courseService = courseService;
    }
    
    public async checkRequiredFields(
        request: Request, 
        response: Response, 
        next: NextFunction
    ): Promise<Response | void> {
        const { courseId, name, semester, sks } = request.body;

        if (ValidatorUtil.areFieldsEmpty(courseId, name, semester, sks) === true)
            throw new AppError(400, "COURSE_REQUIRED_FIELDS");

        return next();
    }

    public async checkValidity(
        request: Request<{ courseId: string }>, 
        response: Response, 
        next: NextFunction
    ): Promise<Response | void> {
        const { courseId, newCourseId, name, alias, description, semester, sks } = request.body;

        const file: FileUpload.UploadedFile = request.files?.file as FileUpload.UploadedFile;
        const buffer: Buffer | null = file?.data;

        if (courseId || newCourseId) {
            const validationResult = 
                courseId ?
                    ValidatorUtil.checkIdValidity(courseId.trim(), 3, 16) :
                    ValidatorUtil.checkIdValidity(newCourseId.trim(), 3, 16);
            
            if (validationResult == "INVALID")
                throw new AppError(400, "COURSE_ID_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "COURSE_ID_TOO_LONG");

            if (validationResult == "TOO_SHORT")
                throw new AppError(400, "COURSE_ID_TOO_SHORT");
        }
        if (name) {
            const validationResult = ValidatorUtil.checkEntityNameValidity(name.trim(), 3, 128);
            
            if (validationResult == "INVALID")
                throw new AppError(400, "COURSE_NAME_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "COURSE_NAME_TOO_LONG");

            if (validationResult == "TOO_SHORT")
                throw new AppError(400, "COURSE_NAME_TOO_SHORT");
        }
        if (alias) {
            const validationResult = ValidatorUtil.checkEntityNameValidity(alias.trim(), 3, 16);
            
            if (validationResult == "INVALID")
                throw new AppError(400, "COURSE_ALIAS_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "COURSE_ALIAS_TOO_LONG");

            if (validationResult == "TOO_SHORT")
                throw new AppError(400, "COURSE_ALIAS_TOO_SHORT");
        }
        if (description) {
            const validationResult = ValidatorUtil.checkDescriptionValidity(description.trim(), 1000);
            
            if (validationResult == "INVALID")
                throw new AppError(400, "COURSE_DESCRIPTION_INVALID");

            if (validationResult == "TOO_LONG")
                throw new AppError(400, "COURSE_DESCRIPTION_TOO_LONG");
        }
        if (semester) {
            if (typeof semester !== "number")
                throw new AppError(400, "COURSE_SEMESTER_INVALID");
        }
        if (sks) {
            if (typeof sks !== "number")
                throw new AppError(400, "COURSE_SKS_INVALID");
        }
        if (buffer) {
            const validationResult = await ValidatorUtil.checkImageFileValidityAsync(buffer);
            
            if (validationResult == "NOT_SUPPORTED")
                throw new AppError(400, "COURSE_BANNER_NOT_SUPPORTED");

            if (validationResult == "TOO_BIG")
                throw new AppError(400, "COURSE_BANNER_TOO_BIG");
        }
        
        return next();
    }

    public async assignCourseInfo(
        request: Request<{ courseId: string }>, 
        response: Response, 
        next: NextFunction
    ): Promise<Response | void> {
        const { courseId } = request.params;
        const course = await this.courseService.findByCourseId(courseId);

        if (course) {
            response.locals.course = course;
            return next();
        }
        else {
            throw new AppError(404, "COURSE_NOT_EXISTS");
        }
    }
}