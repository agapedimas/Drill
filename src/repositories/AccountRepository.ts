import { fileURLToPath } from "node:url";
import fs from "fs/promises";
import path from "path";

import type Database from "../Database.ts";
import type Account from "../models/Account.ts";
import type { AccountRole } from "../models/Account.ts";

export default class AccountRepository {
    private readonly moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
    private readonly pictureFolderPath = path.resolve(this.moduleDirectory, "../../data/pp");
    
    private database: Database;

    constructor(database: Database) {
        this.database = database;
    }

    public async findAll(): Promise<Account[]> {
        const queryResult = await this.database.doQuery(`
            SELECT * FROM AccountView
            `);
        const rows = queryResult.rows ?? [];
        return rows as Account[];
    }

    public async findByAccountId(accountId: string): Promise<Account | null> {
        const queryResult = await this.database.doQuery(`
            SELECT *
            FROM AccountView
            WHERE id = ?
            LIMIT 1
            `, [accountId]);
        const data = queryResult.rows?.[0];
        return data as Account;
    }

    public async findByEmail(email: string): Promise<Account | null> {
        const queryResult = await this.database.doQuery(`
            SELECT *
            FROM AccountView
            WHERE email = ?
            LIMIT 1
            `, [email]);
        const data = queryResult.rows?.[0];
        return data as Account;
    }

    public async add(
        accountId: string,
        email: string,
        fullname: string,
        saltAndHashedPassword: string,
        role: string
    ): Promise<string | null> {
        const queryResult = await this.database.doQuery(`
            INSERT INTO Account
                (id, email, fullname, password, roleId)
            VALUES
                (?, ?, ?, ?, (SELECT id FROM Role WHERE name=?))
            `, [accountId, email, fullname, saltAndHashedPassword, role]);
        return accountId;
    }

    public async update(
        accountId: string,
        email?: string,
        fullname?: string,
        saltAndHashedPassword?: string
    ): Promise<boolean> {
        const queryResult = await this.database.doQuery(`
            UPDATE Account
            SET
                email = COALESCE(?, email),
                fullname = COALESCE(?, fullname),
                password = COALESCE(?, password)
            WHERE
                id = ?
            `, [email ?? null, fullname ?? null, saltAndHashedPassword ?? null, accountId]);
        return queryResult.isSuccess;
    }

    public async remove(accountId: string): Promise<boolean> {
        await this.removePicture(accountId);
        const queryResult = await this.database.doQuery(`
            DELETE FROM Account
            WHERE id = ?
            `, [accountId]);
        return queryResult.isSuccess;
    }

    public async getSaltAndHashedPassword(email: string): Promise<string | null> {
        const queryResult = await this.database.doQuery(`
            SELECT password
            FROM Account
            WHERE email = ?
            LIMIT 1
            `, [email]);
        const data = queryResult.rows?.[0];
        return data?.password;
    }

    public async getRole(accountId: string): Promise<AccountRole> {
        const queryResult = await this.database.doQuery(`
            SELECT role
            FROM AccountView
            WHERE id = ?
            LIMIT 1
            `, [accountId]);
        const data = queryResult.rows?.[0];
        return data?.role;
    }

    public async getPictureId(accountId: string): Promise<string | null> {
        const queryResult = await this.database.doQuery(`
            SELECT pictureId 
            FROM Account
            WHERE id = ?
            `, [accountId]);
        const account = queryResult.rows?.[0] as Account;
        return account?.pictureId;
    }

    private async setPictureId(accountId: string, pictureId: string | null): Promise<boolean> {
        const queryResult = await this.database.doQuery(`
            UPDATE Account
            SET pictureId = ?
            WHERE id = ?
            `, [pictureId, accountId]);
        return queryResult.isSuccess;
    }

    public async getPicture(accountId: string): Promise<Buffer | null> {
        const pictureId = await this.getPictureId(accountId);

        if (pictureId == null)
            return null;

        const picturePath = this.pictureFolderPath + "/" + pictureId;

        try {
            return await fs.readFile(picturePath);
        }
        catch(err) {
            console.error(err);
            return null;
        }
    }

    public async setPicture(accountId: string, newPictureId: string, buffer: Buffer): Promise<string> {
        const pictureFilePath = path.join(this.pictureFolderPath, newPictureId);
        await fs.mkdir(this.pictureFolderPath, { recursive: true });
        
        // Save to disk
        await fs.writeFile(pictureFilePath, buffer);
        
        // Remove old picture
        await this.removePicture(accountId);
        // Update database
        await this.setPictureId(accountId, null);

        return newPictureId;
    }

    public async removePicture(accountId: string): Promise<boolean> {
        // Remove old picture if exists
        const oldPictureId = await this.getPictureId(accountId);
        if (oldPictureId) {
            try {
                await fs.unlink(path.join(this.pictureFolderPath, oldPictureId));
            }
            catch (error) {
                console.error(error);
            }
        }

        // Update database
        await this.setPictureId(accountId, null);
        
        return true;
    }
}