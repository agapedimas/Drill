import GoogleConfiguration from "../configurations/GoogleConfiguration.ts";

export default class GoogleAuthenticationService {
    /**
     * @returns Google Account ID
     */
    public async authenticate(code: string): Promise<GoogleAccount> {
        // Exchange authorization code for tokens.
        const { tokens } = await GoogleConfiguration.client.getToken(code);

        if (!tokens.id_token)
            throw new Error("Google ID token is missing.");

        // Verify Google ID token.
        const ticket = await GoogleConfiguration.client.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const googleAccount = ticket.getPayload();

        if (!googleAccount || !googleAccount.sub)
            throw new Error("Invalid Google account.");

        if (!googleAccount.email || !googleAccount.email_verified)
            throw new Error("Google email is not verified.");

        return new GoogleAccount(
            googleAccount.sub,
            googleAccount.name,
            googleAccount.email,
            googleAccount.picture
        );
    }
}

export class GoogleAccount {
    public id: string;
    public name: string | undefined;
    public email: string;
    public pictureUrl: string | undefined;

    constructor(id: string, name: string | undefined, email: string, pictureUrl: string | undefined) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.pictureUrl = pictureUrl;
    }
}