import type Router from "../Router.ts";

import type AuthorizationMiddleware from "../middlewares/AuthorizationMiddleware.ts";
import type AccountMiddleware from "../middlewares/AccountMiddleware.ts";
import type PageController from "../controllers/PageController.ts";

import type CourseController from "../controllers/CourseController.ts";
import type CourseMiddleware from "../middlewares/CourseMiddleware.ts";

export default class CourseRoute {
    constructor(
        router: Router,
        pageController: PageController,
        accountMiddleware: AccountMiddleware,
        authorizationMiddleware: AuthorizationMiddleware,
        courseController: CourseController,
        courseMiddleware: CourseMiddleware
    ) {
        router.getMapping("/api/course",
            courseController.findAll);
            
        router.getMapping("/api/course/:courseId",
            courseController.findByCourseId);
            
        router.postMapping("/api/course/:courseId",
            authorizationMiddleware.accessAsAdmin,
            courseMiddleware.checkRequiredFields,
            courseMiddleware.checkValidity,
            courseController.add);
            
        router.putMapping("/api/course/:courseId",
            authorizationMiddleware.accessAsAdmin,
            courseMiddleware.checkValidity,
            courseController.update);
            
        router.deleteMapping("/api/course/:courseId",
            authorizationMiddleware.accessAsAdmin,
            courseController.remove);

        // Banners
        router.getMapping("/banner/default", 
            courseController.getDefaultBanner);

        router.getMapping("/banner/:courseId/:bannerId", 
            courseController.getBanner);

        router.postMapping("/api/course/:courseId/banner",
            authorizationMiddleware.accessAsAdmin,
            courseMiddleware.checkValidity,
            courseController.setBanner);

        router.deleteMapping("/api/course/:courseId/banner",
            authorizationMiddleware.accessAsAdmin,
            courseController.removeBanner);

        // Pages
        router.getMapping("/courses",
            accountMiddleware.assignAccountInfo,
            pageController.sendRenderedPage("course", "member")
        )
        router.getMapping("/courses/:courseId",
            accountMiddleware.assignAccountInfo,
            courseMiddleware.assignCourseInfo,
            pageController.sendRenderedPage("course-view", "member")
        )
    }
}
