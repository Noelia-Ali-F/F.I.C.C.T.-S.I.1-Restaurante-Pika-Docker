import {ClientLayout, BasicLayout} from "../layouts";

import {Home, Register} from "../pages/Client";
import {NewsletterConfirm} from "../pages/Client/NewsletterConfirm";

const routesClient = [
    {
        path: "/",
        layout: ClientLayout,
        component: Home,
    },
    {
        path: "/register",
        layout: BasicLayout,
        component: Register,
    },
    {
        path: "/newsletter/confirm",
        layout: BasicLayout,
        component: NewsletterConfirm,
    }
];

export default routesClient;