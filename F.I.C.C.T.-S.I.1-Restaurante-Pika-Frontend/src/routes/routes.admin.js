import {AdminLayout, BasicLayout} from "../layouts";
import {HomeAdmin, UsersAdmin, LoginAdmin, BitacoraAdmin} from "../pages/Admin";
import {ResetPassword} from "../pages/Admin/ResetPassword";

const routesAdmin = [
    {
        path: "/admin/login",
        layout: BasicLayout,
        component: LoginAdmin,
    },
    {
        path: "/reset-password",
        layout: BasicLayout,
        component: ResetPassword,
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