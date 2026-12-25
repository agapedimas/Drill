export type AccountRole = "admin" | "editor" | "member";

export default interface Account {
    id: string;
    googleId: string;
    email: string;
    name: string;
    createdAt: number;
    role: AccountRole;
}