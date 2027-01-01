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
        pictureUrl: string | null,
        role: AccountRole
    ): Promise<string> {
        const accountId = HashUtil.generateUniqueId(email + name);
        email = email.trim();
        name = name.trim();
        if (pictureUrl)
            // Set picture size to 512 px
            pictureUrl = pictureUrl.replace(/=s\d+(-c)?$/, "=s512-c");

        const time: number = Date.now();

        await this.checkDuplicates(email);

        try {
            await this.accountRepository.add(accountId, googleId, email, name, pictureUrl, time, role);
            return accountId;
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "ACCOUNT_CREATE_FAILED");
        }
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
        pictureUrl?: string | null,
    ): Promise<void> {
        if (email) {
            email = email.trim();
            await this.checkDuplicates(email, accountId);
        }
        
        if (name) 
            name = name.trim();

        if (pictureUrl)
            // Set picture size to 512 px
            pictureUrl = pictureUrl.replace(/=s\d+(-c)?$/, "=s512-c");

        await this.checkExistence(accountId);

        try {
            await this.accountRepository.update(accountId, googleId, email, name, pictureUrl);
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "ACCOUNT_UPDATE_FAILED");
        }
    }

    public async remove(accountId: string): Promise<void> {
        await this.checkExistence(accountId);
        try {
            await this.accountRepository.remove(accountId);
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "ACCOUNT_DELETE_FAILED");
        }
    }

    public async getRole(accountId: string): Promise<AccountRole | null> {
        return await this.accountRepository.getRole(accountId);
    }

    public async getDefaultPicture(): Promise<Buffer> {
        return await this.accountRepository.getDefaultPicture();
    }

    public async getPictureUrl(accountId: string): Promise<string | null> {
        return await this.accountRepository.getPictureUrl(accountId);
    }

    private async checkExistence(accountId: string): Promise<void> {
        if (await this.findByAccountId(accountId) === null)
            throw new AppError(404, "ACCOUNT_NOT_EXISTS");
    }

    private async checkDuplicates(email: string, accountId?: string): Promise<void> {
        let account;
        if (accountId)
            account = await this.findByAccountId(accountId)

        const existingEmailAccount = await this.findByEmail(email);

        if (existingEmailAccount !== null && existingEmailAccount.email !== account?.email)
            throw new AppError(409, "ACCOUNT_EMAIL_ALREADY_EXISTS", "account.email.errors.DUPLICATE");
    }
}