import AppVersion from "../commons/AppVersion.ts";

export default {
    name: "Drill",
    shortName: "Drill",
    nameForAdmin: "Drill for Admin",
    nameForEditor: "Drill for Editor",

    version: new AppVersion(2, 1, 0),

    description: "Lorem ipsum",

    host: {
        app: "https://drill.agapedimas.com",
        assets: "https://assets.agapedimas.com"
        // assets: "http://aga.pe:1202"
    },

    path: {
        logo: "https://assets.agapedimas.com/icon_logo.ico",
        logo_wordmark: "https://assets.agapedimas.com/icon_text.png",
        logo_monochrome: "https://assets.agapedimas.com/icon_logo.ico",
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