export default {
    connectionLimit: 10,
    connectTimeout: 20000,
    waitForConnections: true,
    queueLimit: 0,
    host: process.env.SQL_HOST ?? "localhost",
    port: Number(process.env.SQL_PORT) ?? 3306,
    user: process.env.SQL_USERNAME ?? "",
    password: process.env.SQL_PASSWORD ?? "",
    database: process.env.SQL_DATABASE ?? "",
    charset: "utf8mb4",
    allowPublicKeyRetrieval: true
}