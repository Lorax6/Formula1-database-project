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
    poolTimeout: 180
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
// create a new team with a placeholder principal
async function insertTeam(team) {
    return await withOracleDB(async (connection) => {
        try {
            teamresult = await connection.execute(
                'INSERT INTO Team (TeamName) VALUES (:team)',
                [team],
                { autoCommit: true }
            );

            placeholder = "placeholder name";
            await connection.execute(
                'INSERT INTO Employees (Name, TeamName) VALUES (:placeholder, :team)',
                [placeholder, team],
                { autoCommit: true }
            );

            // find auto-assigned employee id for placeholder principal
            employeeResult = await connection.execute(
                'SELECT EmployeeID from Employees where TeamName=:team and Name=:placeholder',
                [team, placeholder],
                { autoCommit: true }
            );
            id = JSON.stringify(employeeResult.rows[0][0]);

            principalresult = await connection.execute(
                'INSERT INTO Principal (PrincipalID) VALUES (:id)',
                [id],
                { autoCommit: true }
            );

            result = await connection.execute(
                'UPDATE Team SET PrincipalID=:id where TeamName=:team',
                [id, team],
                { autoCommit: true }
            );

            return result.rowsAffected && result.rowsAffected > 0;
        } catch(err) {
            // if team already exists, ignore error and proceed
            return true;
        }

    }).catch(() => {
        return true;
    });
}

// create a new expereince years with default rookie status of 0
async function insertDrivers2(exp) {
    return await withOracleDB(async (connection) => {
        try {
            const result = await connection.execute(
                'INSERT INTO Drivers2 VALUES (:exp, 0)',
                [exp],
                { autoCommit: true }
            );

            return result.rowsAffected && result.rowsAffected > 0;
        } catch(err) {
            // if exp already exists, ignore err and proceed
            return true;
        }

    }).catch(() => {
        return true;
    });
}

// create a new drivername with given nationality
async function insertDrivers4(name, nation) {
    return await withOracleDB(async (connection) => {
        try {
            if (nation == "") {
                nation = null;
            }
            const result = await connection.execute(
                'INSERT INTO Drivers4 VALUES (:name, :nation)',
                [name, nation],
                { autoCommit: true }
            );

            return result.rowsAffected && result.rowsAffected > 0;
        } catch(err) {
            // if drivername already exists, ignore err and proceed
            return true;
        }

    }).catch(() => {
        return true;
    });
}

// insert a new driver with given values
async function insertDrivers3(exp, startdate, enddate, datetype, team, name) {
    // ensure any empty inputs are handled as nulls
    if (startdate == ""){
        startdate = null;
    }
    if (enddate == ""){
        enddate = null;
    }
    if (exp == "" && exp != 0){
        exp = null;
    }


    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO Drivers3 (ExperienceYears, StartDate, EndDate, TeamName, DriverName) 
              VALUES (
                :exp, 
                TO_DATE(:startdate, :datetype), 
                TO_DATE(:enddate, :datetype), 
                :team, 
                :name)`,
            [exp, startdate, datetype, enddate, datetype, team, name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch((err) => {
        console.log("error inserting driver ", err);
        return false;
    });
}


// Query 2: UPDATE
// update driver's startdate
async function updateStart(id, newStartDate, datetype) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE Drivers3 SET StartDate=TO_DATE(:newStartDate, :datetype) where DriverID=:id`,
            [newStartDate, datetype, id],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch(() => {
            return false;
        });
}

// update driver's enddate
async function updateEnd(id, newEndDate, datetype) {
    return await withOracleDB(async (connection) => {
        await connection.execute(
            `UPDATE Drivers3 SET EndDate=TO_DATE(:newEndDate, :datetype) where DriverID=:id`,
            { newEndDate, datetype, id},
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected;
        }).catch(() => {
            return false;
        });
}

// update driver's experienceyears
async function updateExp(id, newExp) {
    // create new Exp if needed and update ExperienceYears
    try {
        await insertDrivers2(newExp);
    } catch(err) {
        // if exp already exists, ignore error and proceed
    }

    return await withOracleDB(async (connection) => {
        await connection.execute(
            `UPDATE Drivers3 SET ExperienceYears=:newExp where DriverID=:id`,
            [newExp, id],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected;
        }).catch(() => {
            return false;
        });
}

// update drivers team
async function updateTeam(id, newTeam) {
    // create new team if needed and update TeamName
    try {
        await insertTeam(newTeam);
    } catch(err) {
        // if team already exists, ignore error and proceed
    }

    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE Drivers3 SET TeamName=:newTeam where DriverID=:id`,
            [newTeam, id],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch(() => {
            return false;
        });
}

// update driver's name
async function updateName(id, newName) {
    return await withOracleDB(async (connection) => {
        // due to Oracle limitations, must update both Drivers4 and Drivers3
        // NOTE currently does not delete the old drivername
        // pro: prevents issue of cascading deletes if multiple driverid share the same name and only 1 is being updated
        // con: wastes space in database if many name updates occur
        result = null;
        
        // find current name of driver
        oldNameResult = await connection.execute(
            'SELECT DriverName from Drivers3 where DriverID=:id',
            [id],
            { autoCommit: true }
        );
        oldName = oldNameResult.rows[0][0];

        if (oldName == newName) {
            // no change necessary
            return true;
        } else {
            // find if the name is already in use
            nameAlreadyExists = await connection.execute(
                'SELECT * from Drivers4 where DriverName=:newName', 
                [newName],
                { autoCommit: true}
            );


            if (nameAlreadyExists.rows.length >= 1) {
                // use the existing newName information
                // note this will overwrite the current nationality and replace it with whatever the newName driver's nationality was
                
                // update Drivers3 to new name
                result = await connection.execute(
                    `UPDATE Drivers3 SET DriverName=:newName where DriverID=:id`,
                    [newName, id],
                    { autoCommit: true }
                );

                // // delete the old DriverName row
                // await connection.execute(
                //     `DELETE FROM Drivers4 WHERE DriverName=:oldName`,
                //     [oldName],
                //     { autoCommit: true }
                // );
            } else {
                // newName is not in use already and will need to be created
                // find the current nationality
                nationalityResult = await connection.execute(
                    `SELECT Nationality from Drivers4 where DriverName=:oldName`,
                    [oldName],
                    { autoCommit: true }
                );
                nationality = nationalityResult.rows[0][0];
                
                // simulate updating primary key of DriverName by creating a new row
                driver4result = await connection.execute(
                    `INSERT INTO Drivers4 VALUES (:newName, :nationality)`,
                    [newName, nationality],
                    { autoCommit: true }
                );    

                // update Drivers3 to new name
                result = await connection.execute(
                    `UPDATE Drivers3 SET DriverName=:newName where DriverID=:id`,
                    [newName, id],
                    { autoCommit: true }
                );

                // // delete the old DriverName row
                // await connection.execute(
                //     `DELETE FROM Drivers4 WHERE DriverName=:oldName`,
                //     [oldName],
                //     { autoCommit: true }
                // );
            }
        }
        
        
        return result.rowsAffected && result.rowsAffected;
        }).catch((err) => {
            console.log("error updating name ", err);
            return false;
        });
}

// update driver values based on user input (do nothing is input is empty)
async function updateVals(id, newName, newTeam, newExp, newStartDate, newEndDate, datetype) {
    try {
        // check to ensure input is not null and update accordingly
        if (newStartDate != "" && newStartDate != null) {
            await updateStart(id, newStartDate, datetype);
        }
        if (newEndDate != "" && newEndDate != null) {
            await updateEnd(id, newEndDate, datetype);
        }
        if (newExp !="" || newExp == 0){
            await updateExp(id, newExp);
        }
        if (newTeam != "" && newTeam != null){
            await updateTeam(id, newTeam);
        }
        if (newName != "" && newName != null) {
            await updateName(id, newName);
        }
        return true;
    } catch(err) {
        console.log("Error ", err);
        return false;
    }
}


// Query 3: DELETE
// delete all drivers with given id
async function deleteById(id) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Drivers3 where DriverID=:id`,
             [ id ],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch((err) => {
            console.log("error deleting exp ", err);
            return false;
        });
}

// delete all drivers with given startdate
async function deleteStart(startdate, datetype) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Drivers3 where StartDate=TO_DATE(:startdate, :datetype)`,
            [startdate, datetype],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch((err) => {
            console.log("error deleting start", err);
            return false;
        });
}

// delete all drivers with given enddate
async function deleteEnd(enddate, datetype) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Drivers3 where EndDate=TO_DATE(:enddate, :datetype)`,
            [enddate, datetype],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch((err) => {
            console.log("error deleting end ", err);
            return false;
        });
}

// delete all drivers with given experience years
async function deleteExp(exp) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Drivers3 where ExperienceYears=:exp`,
            { exp },
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch((err) => {
            console.log("error deleting exp ", err);
            return false;
        });
}

// delete all drivers with given team
async function deleteTeam(team) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Drivers3 where TeamName=:team`,
            [team],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch((err) => {
            console.log("error deleting team ", err);
            return false;
        });
}

// delete all drivers with given name
async function deleteName(name) {
    return await withOracleDB(async (connection) => {
        // deleting from Drivers4 will cascade to delete in Drivers3
        const result = await connection.execute(
            `DELETE FROM Drivers4 where DriverName=:name`,
            [name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
        }).catch((err) => {
            console.log("error deleting name ", err);
            return false;
        });
}


// delete all drivers matching input (do nothing if input is empty)
async function deleteVals(id, name, team, exp, startDate, endDate, datetype) {
    try {
        // check to ensure input is not null and delete accordingly
        if (id != "" && id != null) {
            await deleteID(id);
        }
        if (startDate != "" && startDate != null) {
            await deleteStart(startDate, datetype);
        }
        if (endDate != "" && endDate != null) {
            await deleteEnd(endDate, datetype);
        }
        if (exp !="" || exp == null){
            await deleteExp(id, exp);
        }
        if (team != "" && team != null){
            await deleteTeam(team);
        }
        if (name != "" && name != null) {
            await deleteName(name);
        }
        return true;
    } catch(err) {
        return false;
    }
}


// Query 4: SELECT
// search for employees using AND/OR conditions on multiple attributes
async function query4Select(params) {
    return await withOracleDB(async (connection) => {
        let whereClauses = [];
        let bindParams = {};
        
        if (params.name) {
            whereClauses.push("Name LIKE :name");
            bindParams.name = `%${params.name}%`;
        }
        if (params.dept) {
            whereClauses.push("Dept = :dept");
            bindParams.dept = params.dept;
        }
        if (params.teamName) {
            whereClauses.push("TeamName = :teamName");
            bindParams.teamName = params.teamName;
        }
        
        const operator = params.operator && params.operator.toUpperCase() === 'OR' ? ' OR ' : ' AND ';
        const whereClause = whereClauses.length > 0 ? `WHERE ${whereClauses.join(operator)}` : '';
        
        const result = await connection.execute(
            `SELECT EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName 
             FROM Employees ${whereClause}`,
            bindParams
        );
        
        return { success: true, data: result.rows };
    }).catch(err => ({ success: false, message: err.message }));
}

// Query 5: PROJECTION
// display selected attributes from employees table
async function query5Projection(params) {
    return await withOracleDB(async (connection) => {
        const validAttributes = ['EmployeeID', 'Name', 'Dept', 'Pay', 'StartDate', 'EndDate', 'TeamName'];
        const selectedAttrs = params.attributes.filter(attr => validAttributes.includes(attr));
        
        if (selectedAttrs.length === 0) {
            return { success: false, message: "No valid attributes selected", data: [] };
        }
        
        const selectClause = selectedAttrs.join(', ');
        
        const result = await connection.execute(
            `SELECT ${selectClause} FROM Employees`
        );
        
        return { success: true, data: result.rows };
    }).catch(err => ({ success: false, message: err.message, data: [] }));
}

// Query 6: JOIN
// join drivers, races, and competition data to find driver race history
async function query6Join(params) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT d.DriverName, r.RaceName, r.RaceDate, r.RaceType, r.TrackName, 
                    c.TotalRaceTime, c.FastestLapTime
             FROM Drivers3 d
             JOIN CompetesIn c ON d.DriverID = c.DriverID
             JOIN Race1 r ON c.RaceName = r.RaceName AND c.RaceDate = r.RaceDate AND c.TrackName = r.TrackName
             WHERE d.DriverName = :driverName`,
            { driverName: params.driverName }
        );
        
        return { success: true, data: result.rows };
    }).catch(err => ({ success: false, message: err.message, data: [] }));
}

// Query 7: AGGREGATION with GROUP BY
// finds the number of drivers on each team
async function countDrivers() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(DriverID), TeamName FROM Drivers3 GROUP BY TeamName');
        return result.rows;
    }).catch(() => {
        return -1;
    });
}

// Query 8: AGGREGATION with HAVING
// finds the average salary for employees (excluding Executive employees) on a team
// for all teams with avg sponsor funding of more than 5 million
async function avgSponsorSalary() {
    return await withOracleDB(async (connection) => {
        await connection.execute(`CREATE VIEW normalEmployees AS SELECT * FROM Employees WHERE Dept<>'Executive'`)
        const result = await connection.execute('SELECT AVG(Pay), AVG(Fund.Amount), Fund.TeamName FROM normalEmployees JOIN Fund ON normalEmployees.TeamName=Fund.TeamName GROUP BY Fund.TeamName HAVING AVG(Fund.Amount)>=5000000');
        await connection.execute('DROP VIEW normalEmployees');
        return result.rows;
    }).catch(() => {
        return -1;
    });
}

// Query 9: NESTED AGGREGATION with GROUP BY
// For each team, calculate total sponsorship funding and count sponsors,
// then show teams where sponsor count exceeds the database average.
async function query9NestedAgg() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT t.TeamName, SUM(f.Amount) as TotalFunding, COUNT(f.SponsorID) as SponsorCount
             FROM Team t
             LEFT JOIN Fund f ON t.TeamName = f.TeamName
             GROUP BY t.TeamName
             HAVING COUNT(f.SponsorID) > (
                 SELECT AVG(sponsor_count)
                 FROM (
                     SELECT COUNT(SponsorID) as sponsor_count
                     FROM Fund
                     GROUP BY TeamName
                 )
             )
             ORDER BY t.TeamName`
        );
        
        return { success: true, data: result.rows };
    }).catch(err => ({ success: false, message: err.message, data: [] }));
}

// Query 10: DIVISION
// Find all reserve drivers that participated in every race type
async function query10Division() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT DISTINCT rd.ReserveDriverID
             FROM Reserve rd
             JOIN CompetesIn c ON rd.ReserveDriverID = c.DriverID
             JOIN Race1 r ON c.RaceName = r.RaceName AND c.RaceDate = r.RaceDate AND c.TrackName = r.TrackName
             GROUP BY rd.ReserveDriverID
             HAVING COUNT(DISTINCT r.RaceType) = (
                 SELECT COUNT(DISTINCT RaceType)
                 FROM Race2
             )
             ORDER BY rd.ReserveDriverID`
        );
        
        return { success: true, data: result.rows };
    }).catch(err => ({ success: false, message: err.message, data: [] }));
}

// Select all drivers
async function selectAllDrivers() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT d3.DriverID, d4.DriverName, d4.Nationality, d3.ExperienceYears, d3.StartDate, d3.EndDate, d3.TeamName
             FROM Drivers3 d3
             JOIN Drivers4 d4 ON d3.DriverName = d4.DriverName`
        );
        
        return { success: true, data: result.rows };
    }).catch(err => ({ success: false, message: err.message, data: [] }));
}

module.exports = {
    testOracleConnection,
    initializeDatabase,
    insertTeam,
    insertDrivers2,
    insertDrivers4,
    insertDrivers3, 
    updateVals,
    deleteById,
    query4Select,
    query5Projection,
    query6Join,
    countDrivers,
    avgSponsorSalary,
    query9NestedAgg,
    query10Division,
    selectAllDrivers
};