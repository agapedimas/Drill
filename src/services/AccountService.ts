import AppError from "../commons/AppError.ts";
import HashUtil from "../utils/HashUtil.ts";
import ImageUtil from "../utils/ImageUtil.ts";

import type Account from "../models/Account.ts";
import type { AccountRole } from "../models/Account.ts";
import type AccountRepository from "../repositories/AccountRepository.ts";

export default class AccountService {
    private accountRepository: AccountRepository;
    
    constructor(accountRepository: AccountRepository) {
        this.accountRepository = accountRepository;
    }

    public async findAll(): Promise<Account[]> {
        return await this.accountRepository.findAll();
    }

    public async findByAccountId(accountId: string): Promise<Account | null> {
        return await this.accountRepository.findByAccountId(accountId);
    }

    public async findByGoogleId(googleId: string): Promise<Account | null> {
        return await this.accountRepository.findByGoogleId(googleId);
    }

    public async findByEmail(email: string): Promise<Account | null> {
        return await this.accountRepository.findByEmail(email);
    }

    /**
     * Creates a new account.
     * @throws {AppError} When the email is already registered.
     */
    public async add(
        googleId: string,
        email: string,
        name: string,
        role: AccountRole
    ): Promise<string | null> {
        const accountId = HashUtil.generateUniqueId(email + name);
        email = email.trim();
        name = name.trim();

        const time: number = Date.now();

        await this.checkDuplicates(email);
        return await this.accountRepository.add(accountId, googleId, email, name, time, role);
    }

    /**
     * Updates an account.
     * @throws {AppError} When the email is already registered.
     */
    public async update(
        accountId: string,
        googleId?: string,
        email?: string,
        name?: string,
    ): Promise<boolean> {
        if (email) {
            email = email.trim();
            await this.checkDuplicates(email);
        }
        
        if (name) 
            name = name.trim();

        await this.checkExistence(accountId);
        return await this.accountRepository.update(accountId, googleId, email, name);
    }

    public async remove(accountId: string): Promise<boolean> {
        await this.checkExistence(accountId);
        return await this.accountRepository.remove(accountId);
    }

    public async getRole(accountId: string): Promise<AccountRole> {
        return await this.accountRepository.getRole(accountId);
    }

    public async getPicture(accountId: string, pictureId: string): Promise<Buffer | null> {
        // Check picture ID for safety
        // if (pictureId !== await this.accountRepository.getPictureId(accountId)) {
        //     return null;
        // }
        // return await this.accountRepository.getPicture(accountId);
    }

    private async checkExistence(accountId: string): Promise<void> {
        if (await this.findByAccountId(accountId) === null)
            throw new AppError(404, "ACCOUNT_NOT_EXISTS");
    }

    private async checkDuplicates(email: string): Promise<void> {
        if (await this.findByEmail(email) !== null)
            throw new AppError(409, "ACCOUNT_EMAIL_ALREADY_EXISTS");
    }
}