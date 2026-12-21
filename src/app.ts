import Database from "./Database.ts";
import DatabaseConfiguration from "./configurations/DatabaseConfiguration.ts";

import Router from "./Router.ts";

async function initialize(): Promise<void> {
    const database = new Database(DatabaseConfiguration);
    new Router(database);
}

initialize();
