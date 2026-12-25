import AppVersion from "../commons/AppVersion.ts";

export default {
    name: "Drill",
    shortName: "Drill",
    nameForAdmin: "Drill for Admin",
    nameForEditor: "Drill for Editor",

    version: new AppVersion(1, 0, 0),

    description: "Lorem ipsum",

    host: {
        app: "https://drill.agapedimas.com",
        assets: "https://assets.agapedimas.com"
    },

    path: {
        logo: "/assets/logo.webp",
        logo_wordmark: "/assets/logo_wordmark.webp",
        logo_monochrome: "/assets/logo_monochrome.webp",
        thumbnail: "/assets/thumbnail.webp"
    },

    repository: {
        name: "agapedimas/Drill",
        url: new URL("https://github.com/agapedimas/Drill")
    },

    googleClientId: process.env.GOOGLE_CLIENT_ID,

    port: 7199,

    throttle: {
        isEnabled: false,
        delayTime: 750
    },

    maximumRequestSize: 5_000_000
}