import routesAdmin from "./routes.admin.js";
import routesClient from "./routes.client.js";
import {Error404} from "../pages";
import {BasicLayout} from "../layouts";
import { Component } from "react";

const routes = [
    ...routesClient, 
    ...routesAdmin, 
    {
        path: "*",
        layout: BasicLayout,
        component: Error404,
    },
];
export default routes;