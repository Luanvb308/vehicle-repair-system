const { ROLES, authorize } = require('./src/middleware/roleMiddleware');

console.log("ROLES Object:", ROLES);
console.log("ROLES.ADMIN:", ROLES.ADMIN);
console.log("ROLES.STAFF:", ROLES.STAFF);

// Simulate authorize call
const middleware = authorize(ROLES.ADMIN, ROLES.STAFF);
const req = { user: { role: 'staff' } };
const res = { 
    status: (code) => ({ 
        json: (msg) => console.log(`Response ${code}:`, msg) 
    }) 
};
const next = () => console.log("Next called! Access granted.");

console.log("\nSimulating authorize for role 'staff':");
middleware(req, res, next);

const req2 = { user: { role: 'customer' } };
console.log("\nSimulating authorize for role 'customer':");
middleware(req2, res, next);
