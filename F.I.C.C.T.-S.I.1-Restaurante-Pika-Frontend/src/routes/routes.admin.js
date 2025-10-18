import {AdminLayout, BasicLayout} from "../layouts";
import {HomeAdmin, UsersAdmin, LoginAdmin, BitacoraAdmin, InsumosAdmin} from "../pages/Admin";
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
    },
    {
        path: "/admin/insumos",
        layout: AdminLayout,
        component: InsumosAdmin,
    }
];

export default routesAdmin;