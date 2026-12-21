import type Router from "../Router.ts";

export default class PingRoute {
    constructor(router: Router) {
        router.postMapping("/", function(request, res) {
            response.send();
        })
    }
}