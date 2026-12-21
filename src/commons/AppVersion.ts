export default class AppVersion {
    private readonly major: number;
    private readonly minor: number;
    private readonly patch: number;

    constructor(major: number, minor: number, patch: number) {
        this.major = major;
        this.minor = minor;
        this.patch = patch;
    }
    
    toString() : string {
        return this.major + "." + this.minor + "." + this.patch;
    }
}