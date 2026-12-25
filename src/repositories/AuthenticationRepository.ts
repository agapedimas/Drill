import type Database from "../Database.ts";
import type Account from "../models/Account.ts";
import type Authentication from "../models/Authentication.ts";

export default class AuthenticationRepository {
    private database: Database;

    constructor(database: Database) {
        this.database = database;
    }

    // Add authentication details and returns authentication ID
    public async add(accountId: string, time: number, ipAddress?: string): Promise<number | null> {
        const queryResult = await this.database.doQuery(`
                REPLACE INTO 
                    authentication (account_id, ip_address, time)
                VALUES 
                    (?,?,?)
            `, [accountId, ipAddress ?? null, time]
        );
        return queryResult.insertId;
    }

    // Remove account from authentication
    public async removeByAuthenticationId(authenticationId: number): Promise<void> {
        await this.database.doQuery(`
            DELETE FROM authentication 
            WHERE id = ?
        `, [authenticationId]);
    }

    public async removeByAccountId(accountId: string): Promise<void> {
        await this.database.doQuery(`
            DELETE FROM authentication 
            WHERE account_id = ?
        `, [accountId]);
    }

    public async findByAuthenticationId(authenticationId: number): Promise<Authentication | null> {
        const queryResult = await this.database.doQuery(`
            SELECT * FROM authentication
            WHERE id = ?
            LIMIT 1
        `, [authenticationId]);
        const data = queryResult.rows?.[0] ?? null;
        return data as Authentication;
    }

    public async findByAuthenticationIdAndRoles(authenticationId: number, roles: Account["role"][]): Promise<Authentication | null> {
        throw new Error("Not implemented yet.");

        const queryResult = await this.database.doQuery(`
            SELECT * FROM authentication
            WHERE id = ?
            LIMIT 1
        `, [authenticationId]);
        const data = queryResult.rows?.[0] ?? null;
        return data as Authentication;
    }
}