import {ClientLayout, BasicLayout} from "../layouts";

import {Home, Register} from "../pages/Client";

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
    }
];

export default routesClient;