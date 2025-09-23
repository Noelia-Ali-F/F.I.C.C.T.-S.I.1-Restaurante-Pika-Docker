import {AdminLayout, BasicLayout} from "../layouts";
import {HomeAdmin, UsersAdmin, LoginAdmin, BitacoraAdmin} from "../pages/Admin";

const routesAdmin = [
    {
        path: "/admin/login",
        layout: BasicLayout,
        component: LoginAdmin,
    },
    {
        path: "/admin",
        layout: AdminLayout,
        component: HomeAdmin,
    },
    {
        path: "/admin/users",
        layout: AdminLayout,
        component: UsersAdmin,
    },
    {
        path: "/admin/bitacora",
        layout: AdminLayout,
        component: BitacoraAdmin,
    }
];

export default routesAdmin;