import BaseModel from "./BaseModel.ts";

export default class Course extends BaseModel {
    public id!: string;
    public name!: string;
    public alias!: string | null;
    public description!: string | null;
    public semester!: number;
    public sks!: number;
    public bannerId!: number;
    public isDeletable: boolean;

    constructor(data: Record<string, unknown>) {
        super();
        this.initialize(data);

        this.isDeletable = Boolean(data.is_deletable);
    }
}