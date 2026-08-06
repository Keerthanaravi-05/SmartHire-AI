const mysql = require("mysql2");
const connection = mysql.createConnection({
    host: process.env.MYSQLHOST || "localhost",
    user: process.env.MYSQLUSER || "root",
    password: process.env.MYSQLPASSWORD || "keerthana@2005",
    database: process.env.MYSQLDATABASE || "smarthire",
    port: process.env.MYSQLPORT || 3306
});
connection.connect((err) => {
    if (err) {
        console.log("❌ Database Connection Failed");
        console.log(err);
    } else {
        console.log("✅ MySQL Connected Successfully");
    }
});
module.exports = connection;
