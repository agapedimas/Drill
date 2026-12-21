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

    public async findByEmail(email: string): Promise<Account | null> {
        return await this.accountRepository.findByEmail(email);
    }

    /**
     * Creates a new account.
     * @throws {AppError} When the email is already registered.
     */
    public async add(
        email: string,
        fullname: string,
        password: string,
        role: string
    ): Promise<string | null> {
        const accountId = HashUtil.generateUniqueId(email + fullname);
        email = email.trim();
        fullname = fullname.trim();
        password = await HashUtil.toHashString(password);

        await this.checkDuplicates(email);
        return await this.accountRepository.add(accountId, email, fullname, password, role);
    }

    /**
     * Updates an account.
     * @throws {AppError} When the email is already registered.
     */
    public async update(
        accountId: string,
        email?: string,
        fullname?: string,
        password?: string
    ): Promise<boolean> {
        if (email) {
            email = email.trim();
            await this.checkDuplicates(email);
        }
        
        if (fullname) 
            fullname = fullname.trim();

        if (password)
            password = await HashUtil.toHashString(password);

        await this.checkExistence(accountId);
        return await this.accountRepository.update(accountId, email, fullname, password);
    }

    public async remove(accountId: string): Promise<boolean> {
        await this.checkExistence(accountId);
        return await this.accountRepository.remove(accountId);
    }

    public async areCredentialsValid(email: string, password: string): Promise<boolean> {
        const saltAndHashedPassword = await this.accountRepository.getSaltAndHashedPassword(email);
        
        if (saltAndHashedPassword == null)
            return false;
        
        return await HashUtil.isMatch(password, saltAndHashedPassword);
    }

    public async getRole(accountId: string): Promise<AccountRole> {
        return await this.accountRepository.getRole(accountId);
    }

    public async getPicture(accountId: string, pictureId: string): Promise<Buffer | null> {
        // Check picture ID for safety
        if (pictureId !== await this.accountRepository.getPictureId(accountId)) {
            return null;
        }
        return await this.accountRepository.getPicture(accountId);
    }

    public async setPicture(accountId: string, buffer: Buffer): Promise<string> {
        buffer = 
            await ImageUtil.resizeBuffer(buffer, { 
                width: 720, 
                height: 720, 
                horizontalAlignment: "center", 
                verticalAlignment: "center" 
            });

        const pictureId = HashUtil.generateUniqueId(accountId);
        return this.accountRepository.setPicture(accountId, pictureId, buffer);
    }

    public async removePicture(accountId: string): Promise<boolean> {
        return this.accountRepository.removePicture(accountId);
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