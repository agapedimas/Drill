import BaseModel from "./BaseModel.ts";

export default class Topic extends BaseModel {
    public id!: number;
    public name!: string;
    public problemCount!: number;
    public lastEdited!: number | null;
    public courseId!: string;

    constructor(data: Record<string, unknown>) {
        super();
        this.initialize(data);
    }
}