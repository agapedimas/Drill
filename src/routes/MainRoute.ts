import type Router from "../Router.ts";
import type AccountMiddleware from "../middlewares/AccountMiddleware.ts";
import type PageController from "../controllers/PageController.ts";
import type AuthorizationMiddleware from "../middlewares/AuthorizationMiddleware.ts";

export default class MainRoute {
    constructor(
        router: Router, 
        pageController: PageController,
        accountMiddleware: AccountMiddleware,
        authorizationMiddleware: AuthorizationMiddleware
    ) {
        router.getMapping("/", 
            pageController.sendRenderedPage("index", "main"));
            
        router.getMapping("/faq", 
            pageController.sendRenderedPage("faq", "main"));

        router.getMapping("/admin", 
            authorizationMiddleware.viewAsAdminOrEditor,
            pageController.sendRenderedPage("index", "admin"));

        router.getMapping("/admin/home",
            authorizationMiddleware.viewAsAdminOrEditor,
            accountMiddleware.assignAccountInfo,
            pageController.sendRenderedPage("home", "admin"));

        router.getMapping("/admin/settings",
            authorizationMiddleware.viewAsAdminOrEditor,
            accountMiddleware.assignAccountInfo,
            pageController.sendRenderedPage("settings", "admin"));
    }
}