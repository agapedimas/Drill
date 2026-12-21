import type Router from "../Router.ts";
import type PageController from "../controllers/PageController.ts";

import type AuthenticationController from "../controllers/AuthenticationController.ts";
import type AuthenticationMiddleware from "../middlewares/AuthenticationMiddleware.ts";
import type AccountMiddleware from "../middlewares/AccountMiddleware.ts";

export default class AuthenticationRoute {
    constructor(
        router: Router,
        pageController: PageController,
        authenticationController: AuthenticationController,
        authenticationMiddleware: AuthenticationMiddleware,
        accountMiddleware: AccountMiddleware
    ) {
        router.postMapping("/api/signin",
            authenticationController.signIn);
        router.postMapping("/api/signup", 
            accountMiddleware.checkRequiredFields,
            accountMiddleware.checkValidity, 
            authenticationController.signUp);

        router.getMapping("/signin", 
            authenticationMiddleware.needAuthAndRedirect,
            pageController.sendRenderedPage("signin", "auth"));
        router.getMapping("/signup", 
            authenticationMiddleware.needAuthAndRedirect,
            pageController.sendRenderedPage("signup", "auth"));
        router.getMapping("/signout", 
            authenticationController.signOut);
    }
}