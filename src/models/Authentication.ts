import BaseModel from "./BaseModel.ts";

export default class Authentication extends BaseModel {
    public id!: number;
    public accountId!: string;
    public ipAddress!: string;
    public time!: number;

    constructor(data: Record<string, unknown>) {
        super();
        this.initialize(data);
    }
}