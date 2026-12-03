import AuthController from './AuthController'
import UserController from './UserController'
import RoleController from './RoleController'
import PageController from './PageController'
import PagePermissionController from './PagePermissionController'
import ActivityController from './ActivityController'
import MessageController from './MessageController'

const Controllers = {
    AuthController: Object.assign(AuthController, AuthController),
    UserController: Object.assign(UserController, UserController),
    RoleController: Object.assign(RoleController, RoleController),
    PageController: Object.assign(PageController, PageController),
    PagePermissionController: Object.assign(PagePermissionController, PagePermissionController),
    ActivityController: Object.assign(ActivityController, ActivityController),
    MessageController: Object.assign(MessageController, MessageController),
}

export default Controllers