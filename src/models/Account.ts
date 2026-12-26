import BaseModel from "./BaseModel.ts";

export type AccountRole = "admin" | "editor" | "member";

export default class Account extends BaseModel {
    public id!: string;
    public googleId!: string;
    public email!: string;
    public name!: string;
    public createdAt!: number;
    public role!: AccountRole;
    public pictureUrl!: string | null;

    constructor(data: Record<string, unknown>) {
        super();
        this.initialize(data);
    }
}