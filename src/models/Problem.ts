import BaseModel from "./BaseModel.ts";

export default class Problem extends BaseModel {
    public id!: number;
    public question!: string;
    public year!: number;
    public timeAdded!: number;
    public lastEdited!: number | null;
    public courseId!: string;
    public topicId!: number;
    public problemTypeId!: number;

    constructor(data: Record<string, unknown>) {
        super();
        this.initialize(data);
    }
}