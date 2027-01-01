import AppError from "../commons/AppError.ts";
import type AuthenticationRepository from "../repositories/AuthenticationRepository.ts";

export default class AuthenticationService {
    private authenticationRepository: AuthenticationRepository
    
    constructor(authenticationRepository: AuthenticationRepository) {
        this.authenticationRepository = authenticationRepository;
    }

    public async add(accountId: string, ipAddress?: string): Promise<number> {
        const time: number = Date.now();
        try {
            const authenticationId = await this.authenticationRepository.add(accountId, time, ipAddress);
            return authenticationId;
        }
        catch(error) {
            console.error(error);
            throw new AppError(500, "AUTHENTICATION_SIGNIN_FAILED", "authentication.errors.something_went_wrong");
        }
    }

    public async removeByAuthenticationId(authenticationId: number): Promise<void> {
        if (isNaN(authenticationId))
            return;
        try { 
            await this.authenticationRepository.removeByAuthenticationId(authenticationId);
        }
        catch(error) {
            console.error(error);
        }
    }

    public async removeByAccountId(accountId: string): Promise<void> {
        try { 
            await this.authenticationRepository.removeByAccountId(accountId);
        }
        catch(error) {
            console.error(error);
        }
    }

    public async isSignedIn(authenticationId: number): Promise<boolean> {
        if (isNaN(authenticationId))
            return false;
        
        const authentication = await this.authenticationRepository.findByAuthenticationId(authenticationId);
        return authentication !== null;
    }
}