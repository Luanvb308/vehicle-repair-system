// Các role hợp lệ trong hệ thống
const ROLES = {
    ADMIN:             'admin',
    STAFF:             'staff',
    CUSTOMER:          'customer',
    MOBILE_TECHNICIAN: 'mobile_technician',
    STORE_MANAGER:     'store_manager'
};

/**
 * Middleware phân quyền.
 * Cách dùng: authorize(ROLES.ADMIN) hoặc authorize('admin', 'mobile_technician')
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        const userRole = req.user?.role?.toLowerCase().trim();
        const requiredRoles = roles.map(r => r.toLowerCase().trim());
        
        console.log(`[Auth] Checking access: User Role='${userRole}', Required Roles=[${requiredRoles.join(', ')}]`);
        
        if (!req.user || !requiredRoles.includes(userRole)) {
            console.warn(`[Auth] Access Denied: User Role '${userRole}' not in [${requiredRoles.join(', ')}]`);
            return res.status(403).json({
                message: `Từ chối truy cập. Role '${req.user?.role || 'unknown'}' không có quyền này.`
            });
        }
        next();
    };
};

module.exports = { authorize, ROLES };
