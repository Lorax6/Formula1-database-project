const express = require('express');
const appService = require('./appService');

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

// Initializes the database using setup.sql
router.post("/setup-db", async (req, res) => {
    const setupResult = await appService.initializeDatabase();
    if (setupResult.success) {
        res.json({ success: true, message: setupResult.message });
    } else {
        res.status(500).json({ success: false, message: setupResult.message });
    }
});

// Query 1: INSERT
router.post("/insert-driver", async (req, res) => {
    const { exp, startdate, enddate, datetype, team, name, nation} = req.body;
    await appService.insertTeam(team);
    await appService.insertDrivers2(exp);
    await appService.insertDrivers4(name, nation);
    try {
        const insertResult = await appService.insertDrivers3(exp, startdate, enddate, datetype, team, name);
        console.log(insertResult);
        if (insertResult) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch(err) {
        res.status(400).json({ success: false, message: err.message});
    }
    
});

// Query 2: UPDATE
router.post("/update-vals", async (req, res) => {
    const { id, newName, newTeam, newExp, newStartDate, newEndDate, datetype } = req.body;
    try {
        const updateResult = await appService.updateVals(id, newName, newTeam, newExp, newStartDate, newEndDate, datetype);
        if (updateResult) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch(err) {
        res.status(400).json({ success: false, message: err.message});
    }
});

// Query 3: DELETE
router.post("/delete-vals", async (req, res) => {
    const { id, name, team, exp, startDate, endDate, datetype } = req.body;
    try {
        const updateResult = await appService.deleteVals(id, name, team, exp, startDate, endDate, datetype);
        if (updateResult) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false });
        }
    } catch(err) {
        res.status(400).json({ success: false, message: err.message});
    }
});

// Query 4: SELECT (with AND/OR conditions)
router.post("/query4-select", async (req, res) => {
    const result = await appService.query4Select(req.body);
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, message: result.message });
    }
});

// Query 4: part 2 SELECT drivers
router.post("/select-Drivers", async (req,res) => {
    const result = await appService.selectDrivers(params);
    if (result.success) {
        res.json( { success: true, data: result.data});
    } else {
        res.status(500).json({ success:false, message: result.message});
    }
})

// Query 5: PROJECTION
router.post("/query5-projection", async (req, res) => {
    const result = await appService.query5Projection(req.body);
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, message: result.message });
    }
});

// Query 6: JOIN
router.post("/query6-join", async (req, res) => {
    const result = await appService.query6Join(req.body);
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, message: result.message });
    }
});

// Query 7: AGGREGATION with GROUP BY
router.get('/query7-aggregation', async (req, res) => {
    const outputTable = await appService.countDrivers();
    if (outputTable.length >= 0) {
        res.json({ 
            success: true,  
            data: outputTable
        });
    } else {
        res.status(500).json({ 
            success: false, 
            data: []
        });
    }
});

// Query 8: AGGREGATION with HAVING
router.get('/avg-sponsor-salary', async (req, res) => {
    const outputTable = await appService.avgSponsorSalary();
    if (outputTable.length >= 0) {
        res.json({ 
            success: true,  
            data: outputTable
        });
    } else {
        res.status(500).json({ 
            success: false, 
            data: []
        });
    }
});

// Query 9: NESTED AGGREGATION with GROUP BY
router.get("/query9-nested-agg", async (req, res) => {
    const result = await appService.query9NestedAgg();
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, message: result.message });
    }
});

// Query 10: DIVISION
router.get("/query10-division", async (req, res) => {
    const result = await appService.query10Division();
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, message: result.message });
    }
});

// Select all drivers
router.get("/select-all-drivers", async (req, res) => {
    const result = await appService.selectAllDrivers();
    if (result.success) {
        res.json({ success: true, data: result.data });
    } else {
        res.status(500).json({ success: false, message: result.message });
    }
});

module.exports = router;