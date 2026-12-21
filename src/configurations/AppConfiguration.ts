import AppVersion from "../commons/AppVersion.ts";

export default {
    name: "App",
    shortName: "App",
    nameForAdmin: "App for Admin",

    version: new AppVersion(1, 0, 0),

    description: "Lorem ipsum",

    host: {
        app: "https://app.agapedimas.com",
        assets: "https://assets.agapedimas.com"
    },

    path: {
        logo: "/assets/logo.webp",
        logo_wordmark: "/assets/logo_wordmark.webp",
        logo_monochrome: "/assets/logo_monochrome.webp",
        thumbnail: "/assets/thumbnail.webp"
    },

    repository: {
        name: "agapedimas/App",
        url: new URL("https://github.com/agapedimas/App")
    },

    port: 3000,

    throttle: {
        isEnabled: false,
        delayTime: 750
    },

    maximumRequestSize: 5_000_000
}