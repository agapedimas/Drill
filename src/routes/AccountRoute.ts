import type Router from "../Router.ts";

import type AccountController from "../controllers/AccountController.ts";
import type AccountMiddleware from "../middlewares/AccountMiddleware.ts";

export default class AccountRoute {
    constructor(
        router: Router,
        accountController: AccountController,
        accountMiddleware: AccountMiddleware
    ) {
        router.getMapping("/pp/:accountId/:pictureId", 
            accountController.getPicture);

        router.postMapping("/pp/:accountId", 
            accountMiddleware.checkAccess, 
            accountMiddleware.checkValidity, 
            accountController.setPicture);

        router.deleteMapping("/pp/:accountId", 
            accountMiddleware.checkAccess, 
            accountController.removePicture);
    }
}
