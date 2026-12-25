import { OAuth2Client } from "google-auth-library";

export default class GoogleConfiguration {

    public static readonly client = new OAuth2Client(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI
    );

    public static readonly scopes = [
        "openid",
        "email",
        "profile"
    ];
}