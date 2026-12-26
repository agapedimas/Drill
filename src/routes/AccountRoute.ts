import type Router from "../Router.ts";

import type AccountController from "../controllers/AccountController.ts";
import type AccountMiddleware from "../middlewares/AccountMiddleware.ts";

export default class AccountRoute {
    constructor(
        router: Router,
        accountController: AccountController,
        accountMiddleware: AccountMiddleware
    ) {
        router.getMapping("/pp/:accountId", 
            accountController.getPicture);
    }
}
