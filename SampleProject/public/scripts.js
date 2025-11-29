/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */


// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    // const statusElem = document.getElementById('dbStatus');
    // const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('http://localhost:65534/check-db-connection', {
        method: "GET"
    });

    //Hide the loading GIF once the response is received.

    // loadingGifElem.style.display = 'none';
    // statusElem.style.display = 'inline';
    response.text()

    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';
    });
}

//fetches data from the demotable and displays it
async function fetchAndDisplayDrivers() {
    const tableElement = document.getElementById('demotable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/select-all-drivers', {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.data;

    // Always clear old, already fetched data before new fetching process.
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

async function fetchAndDisplayEmployees() {
    const name = document.getElementById("employeeName").value;
    const dept = document.getElementById("employeeDept").value;
    const teamName = document.getElementById("employeeTeam").value;
    const operator = document.getElementById("employeeOperator").value;

    const payload = { name, dept, teamName, operator };

    try {
        const response = await fetch("/query4-select", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        const table = document.getElementById("employeeTable");
        const tbody = table.querySelector("tbody");

        tbody.innerHTML = '';

        if (result.success && result.data.length > 0) {

            table.style.display = "table";
            alert("Employee found!"); 

            result.data.forEach(emp => {
                const row = tbody.insertRow();
                emp.forEach((field, index) => {
                    const cell = row.insertCell(index);
                    cell.textContent = field;
                });
            });
        } else {
            table.style.display = "table";
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 7;
            cell.textContent = "No employees found";
        }
    } catch (err) {
        alert("Error fetching employees: " + err.message);
    }
}

// Initializes the database by executing setup.sql
async function setupDatabase() {
    const messageElement = document.getElementById('setupResultMsg');
    
    try {
        const response = await fetch('/setup-db', {
            method: 'POST'
        });

        const responseData = await response.json();

        if (responseData.success) {
            messageElement.textContent = 'Database initialized successfully!';
            messageElement.style.color = 'green';
            fetchAndDisplayDrivers();
        } else {
            messageElement.textContent = 'Database initialization failed: ' + (responseData.message || 'Unknown error');
            messageElement.style.color = 'red';
        }
    } catch (error) {
        messageElement.textContent = 'Error initializing database: ' + error.message;
        messageElement.style.color = 'red';
        console.error(error);
    }
}

// Query 1: INSERT
async function executeInsertQuery() {

    const driverName = document.getElementById("driverName").value;
    const teamName = document.getElementById("team").value;
    const experienceYears = document.getElementById("expYears").value;
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;
    const nationality = document.getElementById("nationality").value;

    if (!driverName) {
        alert('Error: Driver Name is mandatory for insert');
        return;
    }

    if (!teamName) {
        alert('Error: Team name is mandatory for insert');
        return;
    }

    const driverDetails = {
        name: driverName,
        team: teamName,
        exp: experienceYears || null,
        startdate: startDate || null,
        enddate: endDate || null,
        datetype: 'MM-DD-YYYY',
        nation: nationality || null
    };

    try {
        const response = await fetch("/insert-driver", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(driverDetails) 
        });

        const data = await response.json();
        if (data.success) {
            alert("Driver inserted successfully!");
            fetchAndDisplayDrivers();
        } else {
            alert("Failed to insert driver. " + data.message);
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server.");
    }
}

// Query 2: UPDATE
async function executeUpdateQuery() {
    const id = document.getElementById('updateId').value;
    const newName = document.getElementById('updateName').value;
    const newTeam = document.getElementById('updateTeam').value;
    const newExp = document.getElementById('updateExp').value;
    const newStartDate = document.getElementById('updateStartDate').value;
    const newEndDate = document.getElementById('updateEndDate').value;
    const datetype = document.getElementById('updateDatetype').value || 'MM-DD-YYYY';

    if (!id) {
        alert('Driver ID is mandatory for update');
        return;
    }

    const driversResponse = await fetch('/select-all-drivers'); 
    const driversData = await driversResponse.json();
    const drivers = driversData.data; 
    const exists = drivers.some(driver => driver[0] == id); 

    if (!exists) {
        alert("Driver with this ID does not exist!");
        return;
    }

    const response = await fetch('/update-vals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, newName, newTeam, newExp, newStartDate, newEndDate, datetype })
    });

    const data = await response.json();
    console.log("at scripts ", data.message);
    if (data.success) {
            alert("Driver updated successfully!");
            fetchAndDisplayDrivers();
        } else {
            alert("Failed to update driver. " + data.message);
        }
}

// Query 3: DELETE
async function executeDeleteQuery() {
    console.log("Inside deletquery");
    const id = document.getElementById('deleteId').value;

    const name = document.getElementById('deleteName').value;
    const team = document.getElementById('deleteTeam').value;

    const exp = document.getElementById('deleteExp').value;

    const startDate = document.getElementById('deleteStartDate').value;
    const endDate = document.getElementById('deleteEndDate').value;

    const datetype = document.getElementById('deleteDatetype').value || 'MM-DD-YYYY';

    if (!id) {
        alert('Driver ID is mandatory for update');
        return;
    }

    const driversResponse = await fetch('/select-all-drivers'); 
    const driversData = await driversResponse.json();
    const drivers = driversData.data; 
    const exists = drivers.some(driver => driver[0] == id); 

    if (!exists) {
        alert("Driver with this ID does not exist!");
        return;
    }
    
    const response = await fetch('/delete-vals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name, team, exp, startDate, endDate, datetype })
    });

    const data = await response.json();
    const msg = document.getElementById('deleteMessage');
    if (data.success) {
            alert("Driver deleted successfully!");
            fetchAndDisplayDrivers();
        } else {
            alert("Failed to delete driver. " + data.message);
        }
}

//QUERY 5 : SELECT
async function executeQuery4() {
    const name = document.getElementById("empName").value;
    const dept = document.getElementById("empDept").value;
    const teamName = document.getElementById("empTeam").value;
    const operator = document.getElementById("empOperator").value;

    const payload = { name, dept, teamName, operator };

    try {
        const response = await fetch("/query4-select", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        const tableBody = document.querySelector("#employeeTable tbody");
        tableBody.innerHTML = ''; // clear previous rows

        if (result.success && result.data.length > 0) {
            result.data.forEach(emp => {
                const row = tableBody.insertRow();
                emp.forEach((field, index) => {
                    const cell = row.insertCell(index);
                    cell.textContent = field;
                });
            });
        } else {
            const row = tableBody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 7;
            cell.textContent = "No employees found";
        }
    } catch (err) {
        alert("Error fetching employees: " + err.message);
    }
}

async function executeQuery5() {
    const checkboxes = document.querySelectorAll(".proj-attr:checked");
    const selectedAttrs = Array.from(checkboxes).map(cb => cb.value);

    if (selectedAttrs.length === 0) {
        alert("Please select at least one attribute to display!");
        return;
    }

    const payload = { attributes: selectedAttrs };

    try {
        const response = await fetch("/query5-projection", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        const table = document.getElementById("projectionTable");
        const thead = table.querySelector("thead");
        const tbody = table.querySelector("tbody");

        thead.innerHTML = '';
        tbody.innerHTML = ''; // need to clear previous result

        if (result.success && result.data.length > 0) {
            const headerRow = thead.insertRow();
            selectedAttrs.forEach(attr => {
                const th = document.createElement("th");
                th.textContent = attr;
                headerRow.appendChild(th);
            });

            result.data.forEach(row => {
                const tr = tbody.insertRow();
                row.forEach(cellValue => {
                    const td = tr.insertCell();
                    td.textContent = cellValue;
                });
            });

            table.style.display = "table";
        } else {
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = selectedAttrs.length;
            cell.textContent = "No employees found";
            table.style.display = "table";
        }
    } catch (err) {
        alert("Error fetching projection data: " + err.message);
    }
}

// Query 6: JOIN
async function executeQuery6() {
   const driverName = document.getElementById("joinDriverName").value;
    if (!driverName) {
        alert("Please enter a driver name");
        return;
    }

    try {
        const response = await fetch("/query6-join", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ driverName })
        });

        const result = await response.json();
        const table = document.getElementById("joinTable");
        const tbody = table.querySelector("tbody");

        tbody.innerHTML = '';

        if (result.success && result.data.length > 0) {
            table.style.display = "table";

            result.data.forEach(rowData => {
                const row = tbody.insertRow();
                rowData.forEach((cellData, i) => {
                    const cell = row.insertCell(i);
                    cell.textContent = cellData;
                });
            });
        } else {
            table.style.display = "table";
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 7;
            cell.textContent = "No data found for this driver";
        }
    } catch (err) {
        alert("Error fetching join data: " + err.message);
    }
}

// Query 7: AGGREGATION with GROUP BY
async function executeQuery7() {
    try {
        const response = await fetch("/query7-aggregation", {
            method: "GET"
        });

        const result = await response.json();
        const table = document.getElementById("groupByTable");
        const tbody = table.querySelector("tbody");

        tbody.innerHTML = '';

        if (result.success && result.data.length > 0) {
            table.style.display = "table";

            result.data.forEach(rowData => {
                const row = tbody.insertRow();

                // rowData[1] is TeamName, rowData[0] is Count(DriverID)
                const cellTeam = row.insertCell(0);
                cellTeam.textContent = rowData[1];

                const cellCount = row.insertCell(1);
                cellCount.textContent = rowData[0];
            });
        } else {
            table.style.display = "table";
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 2;
            cell.textContent = "No data found";
        }
    } catch (err) {
        alert("Error fetching aggregation data: " + err.message);
    }
}

// Query 8: AGGREGATION with HAVING
async function executeQuery8() {
    try {
        const response = await fetch("/avg-sponsor-salary", {
            method: "GET"
        });

        const result = await response.json();
        const table = document.getElementById("avgSponsorTable");
        const tbody = table.querySelector("tbody");

        tbody.innerHTML = '';

        if (result.success && result.data.length > 0) {
            table.style.display = "table";

            // Assuming result.data rows are: [avgPay, avgFund, teamName]
            result.data.forEach(rowData => {
                const row = tbody.insertRow();

                const cellTeam = row.insertCell(0);
                cellTeam.textContent = rowData[2]; // TeamName

                const cellAvgPay = row.insertCell(1);
                cellAvgPay.textContent = rowData[0]; // Avg(Pay)

                const cellAvgFund = row.insertCell(2);
                cellAvgFund.textContent = rowData[1]; // Avg(Fund.Amount)
            });
        } else {
            table.style.display = "table";
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 3;
            cell.textContent = "No data found";
        }
    } catch (err) {
        alert("Error fetching aggregation data: " + err.message);
    }
}

// Query 9: NESTED AGGREGATION with GROUP BY
async function executeQuery9() {
    fetch("/query9-nested-agg", { method: "GET" })
        .then(response => response.json())
        .then(result => {
            const table = document.getElementById("nestedAggTable");
            const tbody = table.querySelector("tbody");
            tbody.innerHTML = '';

            if (result.success && result.data.length > 0) {
                table.style.display = "table";

                // rowData = [TeamName, TotalFunding, SponsorCount]
                result.data.forEach(rowData => {
                    const row = tbody.insertRow();
                    const cellTeam = row.insertCell(0);
                    cellTeam.textContent = rowData[0]; // TeamName
                    const cellTotalFunding = row.insertCell(1);
                    cellTotalFunding.textContent = rowData[1]; // TotalFunding
                    const cellSponsorCount = row.insertCell(2);
                    cellSponsorCount.textContent = rowData[2]; // SponsorCount
                });
            } else {
                table.style.display = "table";
                const row = tbody.insertRow();
                const cell = row.insertCell(0);
                cell.colSpan = 3;
                cell.textContent = "No teams found";
            }
        })
        .catch(err => {
            alert("Error fetching nested aggregation data: " + err.message);
    });
}

// Query 10: DIVISION
async function executeQuery10() {
    try {
        const response = await fetch("/query10-division", {
            method: "GET"
        });

        const result = await response.json();
        const table = document.getElementById("divisionTable");
        const tbody = table.querySelector("tbody");

        tbody.innerHTML = "";

        if (result.success && result.data.length > 0) {
            table.style.display = "table";

            result.data.forEach(rowData => {
                const row = tbody.insertRow();
                const displayIndices = [0, 1, 2, 3, 4, 7];
                displayIndices.forEach((index, cellIndex) => {
                    const cell = row.insertCell(cellIndex);
                    cell.textContent = rowData[index];
                });
            });
        } else {
            table.style.display = "table";
            const row = tbody.insertRow();
            const cell = row.insertCell(0);
            cell.colSpan = 6;
            cell.textContent = "No reserve drivers participated in ALL race types.";
        }

    } catch (err) {
        alert("Error fetching division data: " + err.message);
    }
}

window.onload = function() {
    checkDbConnection();
    document.getElementById("setupDbBtn").addEventListener("click", setupDatabase);
};


// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
function fetchTableData() {
    fetchAndDisplayUsers();
}