import AppError from "../commons/AppError.ts";

import type Course from "../models/Course.ts";
import type CourseRepository from "../repositories/CourseRepository.ts";

export default class CourseService {
    private courseRepository: CourseRepository;
    
    constructor(accountRepository: CourseRepository) {
        this.courseRepository = accountRepository;
    }

    public async findAll(): Promise<Course[]> {
        return await this.courseRepository.findAll();
    }

    public async findByCourseId(courseId: string): Promise<Course | null> {
        courseId = courseId.trim();
        await this.checkExistence(courseId);
        return await this.courseRepository.findByCourseId(courseId);
    }

    public async getBannerId(courseId: string): Promise<number | null> {
        courseId = courseId.trim();
        await this.checkExistence(courseId);

        return await this.courseRepository.getBannerId(courseId);
    }

    public async getDefaultBanner(): Promise<Buffer> {
        return await this.courseRepository.getDefaultBanner();
    }

    public async getBanner(courseId: string): Promise<Buffer | null> {
        courseId = courseId.trim();
        await this.checkExistence(courseId);

        return await this.courseRepository.getBanner(courseId);
    }

    public async setBanner(courseId: string, buffer: Buffer): Promise<number> {
        courseId = courseId.trim();
        await this.checkExistence(courseId);

        try {
            return await this.courseRepository.setBanner(courseId, buffer);
        }
        catch(error) {
            throw new AppError(500, "COURSE_SET_BANNER_FAILED");
        }
    }

    public async removeBanner(courseId: string): Promise<number> {
        courseId = courseId.trim();
        await this.checkExistence(courseId);

        try {
            return await this.courseRepository.removeBanner(courseId);
        }
        catch(error) {
            throw new AppError(500, "COURSE_REMOVE_BANNER_FAILED");
        }
    }

    public async add(
        courseId: string,
        name: string,
        alias: string | null,
        description: string | null,
        semester: number,
        sks: number
    ): Promise<string> {
        courseId = courseId.trim();
        name = name.trim();

        if (alias)
            alias = alias.trim();

        if (description)
            description = description.trim();

        if (isNaN(semester) || isNaN(sks))
            throw new AppError(400, "COURSE_CREATE_INVALID");

        await this.checkDuplicates(courseId);

        try {
            await this.courseRepository.add(courseId, name, alias, description, semester, sks);
            return courseId;
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "COURSE_CREATE_FAILED");
        }
    }

    public async update(
        courseId: string,
        newCourseId?: string,
        name?: string,
        alias?: string | null,
        description?: string | null,
        semester?: number,
        sks?: number
    ): Promise<void> {
        courseId = courseId.trim();

        if (newCourseId) {
            newCourseId = newCourseId.trim();
            await this.checkDuplicates(newCourseId, courseId);
        }

        if (name)
            name = name.trim();

        if (alias)
            alias = alias.trim();

        if (description)
            description = description.trim();

        if (semester && isNaN(semester) || sks && isNaN(sks))
            throw new AppError(400, "COURSE_UPDATE_INVALID");

        await this.checkExistence(courseId);

        try {
            await this.courseRepository.update(courseId, newCourseId, name, alias, description, semester, sks);
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "COURSE_UPDATE_FAILED");
        }
    }

    public async remove(courseId: string): Promise<void> {
        await this.checkExistence(courseId);
        try {
            await this.courseRepository.remove(courseId);
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "COURSE_DELETE_FAILED");
        }
    }

    private async checkExistence(courseId: string): Promise<void> {
        if (await this.findByCourseId(courseId) === null)
            throw new AppError(404, "COURSE_NOT_EXISTS");
    }

    private async checkDuplicates(newCourseId: string, courseId?: string): Promise<void> {
        let course;
        if (courseId)
            course = await this.findByCourseId(courseId)

        const existingIdCourse = await this.findByCourseId(newCourseId);

        if (existingIdCourse !== null && existingIdCourse.id !== course?.id)
            throw new AppError(409, "COURSE_ID_ALREADY_EXISTS", "course.id.errors.DUPLICATE");
    }
}