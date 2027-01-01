import FileUpload from "express-fileupload";
import type { Request, Response, NextFunction } from "express";
import ResponseUtil from "../utils/ResponseUtil.ts";

import type CourseService from "../services/CourseService.ts";
import Bindable from "../commons/Bindable.ts";

export default class CourseController extends Bindable {
    private courseService: CourseService;
    
    constructor(courseService: CourseService) {
        super();
        this.courseService = courseService;
    }

    public async findAll(
        request: Request,
        response: Response
    ): Promise<void> {
        const courses = await this.courseService.findAll();
        return ResponseUtil.sendApiResponse(response, 200, null, { courses });
    }

    public async findByCourseId(
        request: Request<{ courseId: string }>, 
        response: Response
    ): Promise<void> {
        const { courseId } = request.params;
        const course = await this.courseService.findByCourseId(courseId);
        return ResponseUtil.sendApiResponse(response, 200, null, { course });
    }

    public async getBanner(
        request: Request<{ courseId: string, bannerId: number }>, 
        response: Response
    ): Promise<void> {
        const { courseId, bannerId } = request.params;

        if (courseId == "default") {
            const buffer = await this.courseService.getDefaultBanner();
            // Set cache of default banner to 1 year
            response.header("Cache-Control", "public, max-age=31536000");
            response.header("Content-Type", "image/png");
            return ResponseUtil.sendBufferResponse(response, buffer);
        }
        else {
            const savedBannerId = await this.courseService.getBannerId(courseId);
            const buffer = await this.courseService.getBanner(courseId);

            if (bannerId === savedBannerId && buffer) {
                // Set cache of banner to 1 day
                response.header("Cache-Control", "public, max-age=86400");
                return ResponseUtil.sendBufferResponse(response, buffer);
            }
            else {
                // Redirect to default banner if not available
                // and set cache of default banner to 5 minutes
                response.header("Cache-Control", "public, max-age=300");
                return response.status(307).redirect("/banner/default");
            }
        }
    }

    public async setBanner(
        request: Request<{ courseId: string }>, 
        response: Response
    ): Promise<void> {
        const { courseId } = request.params;

        type NewType = FileUpload.UploadedFile;

        const file: NewType = request.files?.file as FileUpload.UploadedFile;
        const buffer: Buffer | null = file?.data;

        if (buffer) {
            const newBannerId = await this.courseService.setBanner(courseId, buffer);
            return ResponseUtil.sendApiResponse(response, 200, null, { bannerId: newBannerId });
        }
        else {
            return ResponseUtil.sendApiResponse(response, 200);
        }
    }

    public async removeBanner(
        request: Request<{ courseId: string }>, 
        response: Response
    ): Promise<void> {
        const { courseId } = request.params;
        await this.courseService.removeBanner(courseId);
        return ResponseUtil.sendApiResponse(response, 200);
    }

    public async add(
        request: Request, 
        response: Response
    ): Promise<void> {
        const { courseId, name, alias, description, semester, sks } = request.body;
        await this.courseService.add(courseId, name, alias, description, semester, sks);
        return ResponseUtil.sendApiResponse(response, 200);
    }

    public async update(
        request: Request<{ courseId: string }>, 
        response: Response
    ): Promise<void> {
        const { courseId } = request.params;
        const { newCourseId, name, alias, description, semester, sks } = request.body;
        await this.courseService.update(courseId, newCourseId, name, alias, description, semester, sks);
        return ResponseUtil.sendApiResponse(response, 200);
    }

    public async remove(
        request: Request<{ courseId: string }>, 
        response: Response
    ): Promise<void> {
        const { courseId } = request.params;
        await this.courseService.remove(courseId);
        return ResponseUtil.sendApiResponse(response, 200);
    }
}