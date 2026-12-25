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
            SELECT * FROM account_view
            `);
        const rows = queryResult.rows ?? [];
        return rows as Account[];
    }

    public async findByAccountId(accountId: string): Promise<Account | null> {
        const queryResult = await this.database.doQuery(`
            SELECT *
            FROM account_view
            WHERE id = ?
            LIMIT 1
            `, [accountId]);
        const data = queryResult.rows?.[0] ?? null;
        return data as Account;
    }

    public async findByGoogleId(googleId: string): Promise<Account | null> {
        const queryResult = await this.database.doQuery(`
            SELECT *
            FROM account_view
            WHERE google_id = ?
            LIMIT 1
            `, [googleId]);
        const data = queryResult.rows?.[0] ?? null;
        return data as Account;
    }

    public async findByEmail(email: string): Promise<Account | null> {
        const queryResult = await this.database.doQuery(`
            SELECT *
            FROM account_view
            WHERE email = ?
            LIMIT 1
            `, [email]);
        const data = queryResult.rows?.[0] ?? null;
        return data as Account;
    }

    public async add(
        accountId: string,
        googleId: string,
        email: string,
        name: string,
        createdAt: number,
        role: string
    ): Promise<string | null> {
        const queryResult = await this.database.doQuery(`
            INSERT INTO Account
                (id, google_id, email, name, created_at, role_id)
            VALUES
                (?, ?, ?, ?, ?, (SELECT id FROM Role WHERE name=?))
            `, [accountId, googleId, email, name, createdAt, role]);
        return accountId;
    }

    public async update(
        accountId: string,
        googleId?: string,
        email?: string,
        name?: string
    ): Promise<boolean> {
        const queryResult = await this.database.doQuery(`
            UPDATE account
            SET
                google_id = COALESCE(?, google_id),
                email = COALESCE(?, email),
                name = COALESCE(?, name)
            WHERE
                id = ?
            `, [googleId ?? null, email ?? null, name ?? null, accountId]);
        return queryResult.isSuccess;
    }

    public async remove(accountId: string): Promise<boolean> {
        const queryResult = await this.database.doQuery(`
            DELETE FROM account
            WHERE id = ?
            `, [accountId]);
        return queryResult.isSuccess;
    }

    public async getRole(accountId: string): Promise<AccountRole> {
        const queryResult = await this.database.doQuery(`
            SELECT role
            FROM account_view
            WHERE id = ?
            LIMIT 1
            `, [accountId]);
        const data = queryResult.rows?.[0] ?? null;
        return data?.role;
    }
}