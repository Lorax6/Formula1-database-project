const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// Initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

// Gracefully close the connection pool on application termination
async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// Wrapper to manage OracleDB actions
async function withOracleDB(action) {
    const connection = await oracledb.getConnection();
    try {
        return await action(connection);
    } finally {
        await connection.close().catch(err => console.error(err));
    }
}

// Tests the OracleDB connection
async function testOracleConnection() {
    try {
        await withOracleDB(async () => true);
        return true;
    } catch {
        return false;
    }
}

// Initializes the database by executing setup.sql
async function initializeDatabase() {
    const fs = require('fs');
    const path = require('path');
    
    try {
        const sqlScript = fs.readFileSync(path.join(__dirname, 'setup.sql'), 'utf8');
        
        return await withOracleDB(async (connection) => {
            // Parse and execute SQL statements from setup.sql
            const statements = sqlScript
                .split(/;\s*[\r\n]+/)
                .map(stmt => stmt.trim())
                .filter(stmt => stmt.length > 0);
            
            let successCount = 0;
            let errorCount = 0;
            
            for (const statement of statements) {
                try {
                    await connection.execute(statement, [], { autoCommit: true });
                    successCount++;
                } catch (err) {
                    errorCount++;
                    // Suppress expected errors (table doesn't exist during DROP)
                    if (!err.message.includes('ORA-00942')) {
                        console.error(`\nError: ${err.message}`);
                        console.error(`Statement (first 150 chars): ${statement.substring(0, 150)}...\n`);
                    }
                }
            }
            
            console.log(`Database initialized: ${successCount} successful, ${errorCount} errors`);
            return { success: true, message: `Database initialized successfully` };
        });
    } catch (err) {
        console.error('Initialization error:', err.message);
        return { success: false, message: err.message };
    }
}

// Query 1: INSERT
async function query1Insert(params) {
    // TODO
    return { success: false, message: "Not yet implemented" };
}

// Query 2: UPDATE
async function query2Update(params) {
    // TODO
    return { success: false, message: "Not yet implemented" };
}

// Query 3: DELETE
async function query3Delete(params) {
    // TODO
    return { success: false, message: "Not yet implemented" };
}

// Query 4: SELECT
async function query4Select(params) {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

// Query 5: PROJECTION
async function query5Projection(params) {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

// Query 6: JOIN
async function query6Join(params) {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

// Query 7: AGGREGATION with GROUP BY
async function query7Aggregation() {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

// Query 8: AGGREGATION with HAVING
async function query8Having() {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

// Query 9: NESTED AGGREGATION with GROUP BY
async function query9NestedAgg() {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

// Query 10: DIVISION
async function query10Division() {
    // TODO
    return { success: false, message: "Not yet implemented", data: [] };
}

module.exports = {
    testOracleConnection,
    initializeDatabase,
    query1Insert,
    query2Update,
    query3Delete,
    query4Select,
    query5Projection,
    query6Join,
    query7Aggregation,
    query8Having,
    query9NestedAgg,
    query10Division
};