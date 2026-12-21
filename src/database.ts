import fs from "fs";
import mysql from "mysql2";

export default class Database {
    private readonly tableFolderPath = "./src/database/tables/";
    private readonly tableFiles = fs
        .readdirSync(this.tableFolderPath)
        .filter(o => o.endsWith(".sql"))
        .sort(function(a, b) {
            return a.localeCompare(b, undefined, { numeric: true })
        });
    private pool: mysql.Pool;

    constructor(configurations: mysql.PoolOptions) {
        this.pool = mysql.createPool({
            ...configurations,
            multipleStatements: true,
            typeCast: function(field, next)
            {
                if (field.type == "JSON") {
                    const fieldValue = field.string("utf8");
                    if (fieldValue !== null)
                        return JSON.parse(fieldValue);
                } 
                
                return next();
            }
        });
        this.initializeSchemas();
    }

    public getPool(): mysql.Pool {
        return this.pool;
    }

    // Initializes table and view definitions
    private async initializeSchemas(): Promise<void> {
        for (const tableFileName of this.tableFiles) {
            const tableFileContent = fs.readFileSync(this.tableFolderPath + tableFileName, { encoding: "utf-8" });

            const queries = 
                tableFileContent
                    .split(/(?<!\\);/g)
                    .map((o) => o.replace(/\\;/g, ";").trim())
                    .filter((o) => o != "");

            for (const query of queries) {
                const result = await this.doQuery(query);
                if (result.isSuccess == false)
                    break;
            }
        }
    }

    public async doQuery(
        query: string, 
        values: Array<string | number | null | Buffer> = []
    ): Promise<QueryResult> {
        return new Promise<QueryResult>((resolve) => {
            this.pool.query(query, values, function (error, results) {
                if (error) {
                    console.error(error);

                    return resolve({
                        isSuccess: false,
                        rows: null,
                        affectedRows: null,
                        fieldCount: null,
                        insertId: null,
                        message: error.message
                    });
                }
                if (results.constructor.name === "Array") {
                    // SELECT
                    return resolve({
                        isSuccess: true,
                        rows: results as mysql.RowDataPacket[],
                        affectedRows: null,
                        fieldCount: null,
                        insertId: null,
                        message: null
                    });
                }
                else {
                    // INSERT, UPDATE, DELETE
                    const summary = results as mysql.ResultSetHeader;
                    return resolve({
                        isSuccess: true,
                        rows: null,
                        affectedRows: summary.affectedRows,
                        fieldCount: summary.fieldCount,
                        insertId: summary.insertId,
                        message: summary.info
                    });
                }
            });
        });
    }
}

interface QueryResult {
    isSuccess: boolean,
    rows: mysql.RowDataPacket[] | null,
    affectedRows: number | null,
    fieldCount: number | null,
    insertId: number | null,
    message: string | null
}