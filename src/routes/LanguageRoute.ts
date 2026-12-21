import type Router from "../Router.ts";

import type LanguageController from "../controllers/LanguageController.ts";

export default class LanguageRoute {
    constructor(
        router: Router,
        languageController: LanguageController
    ) {
        router.postMapping("/language/:languageId", 
            languageController.setLanguage);
    }
}