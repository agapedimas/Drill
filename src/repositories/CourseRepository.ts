import { fileURLToPath } from "node:url";
import fs from "fs/promises";
import path from "path";

import type Database from "../Database.ts";
import Course from "../models/Course.ts";

export default class CourseRepository {
    private readonly moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
    private readonly bannerFolderPath = path.resolve(this.moduleDirectory, "../../data/banner");
    
    private database: Database;

    constructor(database: Database) {
        this.database = database;
    }

    public async findAll(): Promise<Course[]> {
        const queryResult = await this.database.doQuery(`
            SELECT * 
            FROM course
            `);
        const rows = queryResult.rows ?? [];
        return rows.map(row => new Course(row));
    }

    public async findByCourseId(courseId: string): Promise<Course | null> {
        const queryResult = await this.database.doQuery(`
            SELECT *
            FROM course
            WHERE id = ?
            LIMIT 1
            `, [courseId]);
        const data = queryResult.rows?.[0];
        return data ? new Course(data) : null;
    }

    public async getBannerId(courseId: string): Promise<number | null> {
        const queryResult = await this.database.doQuery(`
            SELECT banner_id
            FROM course
            WHERE id = ?
            LIMIT 1
            `, [courseId]);
        const data = queryResult.rows?.[0];
        const course = data ? new Course(data) : null;

        return course?.bannerId || null;
    }

    private async updateBannerId(courseId: string): Promise<number> {
        const queryResult = await this.database.doQuery(`
            UPDATE course
            SET banner_id = LAST_INSERT_ID(banner_id + 1)
            WHERE id = ?
            `, [courseId]);
        return queryResult.insertId!;
    }

    public async getBanner(courseId: string): Promise<Buffer | null> {
        const bannerFilePath = path.join(this.bannerFolderPath, courseId);
        try {
            return await fs.readFile(bannerFilePath);
        }
        catch (error) {
            throw error;
        }
    }

    public async setBanner(courseId: string, buffer: Buffer): Promise<number> {
        const bannerFilePath = path.join(this.bannerFolderPath, courseId);
        
        // Save to disk
        await fs.writeFile(bannerFilePath, buffer);

        const newBannerId = await this.updateBannerId(courseId);
        return newBannerId;
    }

    public async removeBanner(courseId: string): Promise<number> {
        const bannerFilePath = path.join(this.bannerFolderPath, courseId);

        try {
            // Delete from disk
            await fs.unlink(bannerFilePath);
        }
        catch (error) {
            // Ignore if banner file is not found
            if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
                throw error;
            }
        }

        const newBannerId = await this.updateBannerId(courseId);
        return newBannerId;
    }

    public async add(
        id: string,
        name: string,
        alias: string,
        description: string,
        semester: number,
        sks: number
    ): Promise<string | null> {
        await this.database.doQuery(`
            INSERT INTO course
                (id, name, alias, description, semester, sks)
            VALUES
                (?, ?, ?, ?, ?, ?)
            `, [id, name, alias, description, semester, sks]);
        return id;
    }

    public async update(
        courseId: string,
        name?: string,
        alias?: string,
        description?: string,
        semester?: number,
        sks?: number
    ): Promise<void> {
        await this.database.doQuery(`
            UPDATE account
            SET
                name = COALESCE(?, name),
                alias = COALESCE(?, alias),
                description = COALESCE(?, description),
                semester = COALESCE(?, semester),
                sks = COALESCE(?, sks)
            WHERE
                id = ?
            `, [name, alias, description, semester, sks, courseId]);
    }

    public async remove(courseId: string): Promise<void> {
        await this.database.doQuery(`
            DELETE FROM course
            WHERE id = ?
            `, [courseId]);
    }
}