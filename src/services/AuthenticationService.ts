import type AuthenticationRepository from "../repositories/AuthenticationRepository";

export default class AuthenticationService {
    private authenticationRepository: AuthenticationRepository
    
    constructor(authenticationRepository: AuthenticationRepository) {
        this.authenticationRepository = authenticationRepository;
    }

    public async add(accountId: string, ipAddress?: string): Promise<number | null> {
        return await this.authenticationRepository.add(accountId, ipAddress);
    }

    public async removeByAuthenticationId(authenticationId: number): Promise<void> {
        if (isNaN(authenticationId))
            return;
        await this.authenticationRepository.removeByAuthenticationId(authenticationId);
    }

    public async removeByAccountId(accountId: string): Promise<void> {
        await this.authenticationRepository.removeByAccountId(accountId);
    }

    public async isSignedIn(authenticationId: number): Promise<boolean> {
        if (isNaN(authenticationId))
            return false;
        
        const authentication = await this.authenticationRepository.findByAuthenticationId(authenticationId);
        return authentication !== null;
    }
}