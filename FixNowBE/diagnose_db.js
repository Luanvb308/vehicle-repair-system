const db = require('./src/config/db');

async function checkData() {
    try {
        console.log("--- ROLES TABLE ---");
        const [roles] = await db.query("SELECT * FROM roles");
        console.table(roles);

        console.log("\n--- STAFF USER ---");
        const [users] = await db.query(`
            SELECT u.id, u.name, u.email, u.role_id, r.name as role_name 
            FROM users u 
            JOIN roles r ON u.role_id = r.id 
            WHERE u.email = 'staff@fixnow.com'
        `);
        console.table(users);

        if (users.length > 0) {
            console.log("\nRole comparison check:");
            console.log(`User role from DB: '${users[0].role_name}'`);
            console.log(`Expected 'staff': ${users[0].role_name === 'staff'}`);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkData();
