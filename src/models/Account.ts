export type AccountRole = "owner" | "admin" | "member";

export default interface Account {
    id: string;
    email: string;
    fullname: string;
    created: number;
    role: AccountRole;
    pictureId: string | null;
}