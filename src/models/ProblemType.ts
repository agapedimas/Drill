import BaseModel from "./BaseModel.ts";

export default class ProblemType extends BaseModel {
    public id!: number;
    public name!: string;

    constructor(data: Record<string, unknown>) {
        super();
        this.initialize(data);
    }
}