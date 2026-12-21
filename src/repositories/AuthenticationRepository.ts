import type Database from "../Database.ts";
import type Account from "../models/Account.ts";
import type Authentication from "../models/Authentication.ts";

export default class AuthenticationRepository {
    private database: Database;

    constructor(database: Database) {
        this.database = database;
    }

    // Add authentication details and returns authentication ID
    public async add(accountId: string, ipAddress?: string): Promise<number | null> {
        const queryResult = await this.database.doQuery(`
                REPLACE INTO 
                    Authentication (accountId, ipAddress)
                VALUES 
                    (?,?)
            `, [accountId, ipAddress ?? null]
        );
        return queryResult.insertId;
    }

    // Remove account from authentication
    public async removeByAuthenticationId(authenticationId: number): Promise<void> {
        await this.database.doQuery(`
            DELETE FROM Authentication 
            WHERE id = ?
        `, [authenticationId]);
    }

    public async removeByAccountId(accountId: string): Promise<void> {
        await this.database.doQuery(`
            DELETE FROM Authentication 
            WHERE accountId = ?
        `, [accountId]);
    }

    public async findByAuthenticationId(authenticationId: number): Promise<Authentication | null> {
        const queryResult = await this.database.doQuery(`
            SELECT * FROM Authentication
            WHERE id = ?
            LIMIT 1
        `, [authenticationId]);
        const data = queryResult.rows?.[0];
        return data as Authentication;
    }

    public async findByAuthenticationIdAndRoles(authenticationId: number, roles: Account["role"][]): Promise<Authentication | null> {
        throw new Error("Not implemented yet.");

        const queryResult = await this.database.doQuery(`
            SELECT * FROM Authentication
            WHERE id = ?
            LIMIT 1
        `, [authenticationId]);
        const data = queryResult.rows?.[0];
        return data as Authentication;
    }
}