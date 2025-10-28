-- INIT database
CREATE TABLE Race2(
  RaceType VARCHAR(100) PRIMARY KEY,
  Prize VARCHAR(100)
);

CREATE TABLE Track2(
  City VARCHAR(100) PRIMARY KEY,
  Country VARCHAR(100)
);

CREATE TABLE Track1(
  TrackName VARCHAR(100),
  City VARCHAR(100),
  Length FLOAT,
  PRIMARY KEY (TrackName),
  FOREIGN KEY (City) REFERENCES Track2(City) 
  	ON DELETE CASCADE
);

CREATE TABLE Race1 (
  RaceName VARCHAR(100),
  RaceDate	DATE,
  TrackName VARCHAR(100),
  RaceType VARCHAR(100),
  PRIMARY KEY (RaceName, RaceDate, TrackName),
  FOREIGN KEY (TrackName) REFERENCES Track1(TrackName)
  ON DELETE CASCADE,
  FOREIGN KEY (RaceType) REFERENCES Race2(RaceType)
  ON DELETE SET NULL
);

CREATE TABLE Drivers2(
  ExperienceYears INTEGER PRIMARY KEY ,
  RookieStatus NUMBER(1,0) NOT NULL CHECK (RookieStatus IN (0, 1))
);
-- older versions of Oracle do not support a Boolean datatype so it has been mimicked using Number and a check condition

CREATE TABLE Drivers4(
  DriverName VARCHAR(100) PRIMARY KEY,
  Nationality VARCHAR(100)
);

CREATE TABLE Team (
  TeamName VARCHAR(100) PRIMARY KEY,
  HQ VARCHAR(100),
  PrincipalID INT UNIQUE NOT NULL
);

CREATE TABLE Employees (
  EmployeeID INT PRIMARY KEY,
  Name VARCHAR(100),
  Dept VARCHAR(100),
  Pay INT,
  StartDate DATE,
  EndDate DATE,
  TeamName VARCHAR(100) NOT NULL,
  FOREIGN KEY (TeamName) REFERENCES Team(TeamName)
  	ON DELETE CASCADE
);

CREATE TABLE Principal (
  PrincipalID INT PRIMARY KEY,
  FormerBackground VARCHAR(100),
  FOREIGN KEY (PrincipalID) REFERENCES Employees(EmployeeID)
  	ON DELETE CASCADE
);

ALTER TABLE Team ADD CONSTRAINT TeamREFPrincipal
    FOREIGN KEY (PrincipalID) REFERENCES Principal(PrincipalID)
    ON DELETE CASCADE
    INITIALLY DEFERRED DEFERRABLE;
-- circular foreign key dependency between Team, Principal and Employees
-- Init Team table without foreign key then alter table to have PrincipalID as a foreign key
-- INITALLY DEFERRED DEFERRABLE allows INSERT statements between the 3 in any order and will only check constraint on commit

CREATE TABLE Drivers3(
  DriverID INTEGER PRIMARY KEY,
  ExperienceYears INTEGER,
  StartDate DATE,
  EndDate DATE,
  TeamName VARCHAR(100) NOT NULL,
  DriverName VARCHAR(100),
  FOREIGN KEY (ExperienceYears) REFERENCES Drivers2(ExperienceYears)
  	ON DELETE SET NULL,
  FOREIGN KEY (DriverName) REFERENCES Drivers4(DriverName)
  	ON DELETE CASCADE,
  FOREIGN KEY (TeamName) REFERENCES Team(TeamName)
  	ON DELETE CASCADE
);

CREATE TABLE Main(
  MainDriverID INTEGER PRIMARY KEY,
  RaceWins INTEGER,
  ChampionShipPoints INTEGER,
  FOREIGN KEY (MainDriverID) REFERENCES Drivers3(DriverID)
  	ON DELETE CASCADE
);

CREATE TABLE Reserve(
  ReserveDriverID INTEGER PRIMARY KEY,
  PracticeSessionNum INTEGER,
  FOREIGN KEY (ReserveDriverID) REFERENCES Drivers3(DriverID)
  	ON DELETE CASCADE
);

CREATE TABLE CompetesIn(
	DriverID INTEGER,
	RaceName VARCHAR(100),
	RaceDate DATE,
	TrackName VARCHAR(100),
	TotalRaceTime FLOAT,
	FastestLapTime FLOAT,
	PRIMARY KEY (DriverID,RaceName,RaceDate,TrackName),
	FOREIGN KEY (DriverID) REFERENCES Drivers3(DriverID)
  		ON DELETE CASCADE,
	FOREIGN KEY (RaceName,RaceDate,TrackName) REFERENCES Race1(RaceName,RaceDate,TrackName)
  		ON DELETE CASCADE
);

CREATE TABLE Sponsors2(
  SponsorName VARCHAR(100) PRIMARY KEY,
  Industry VARCHAR(100)
);

CREATE TABLE Sponsors1(
  SponsorID INTEGER PRIMARY KEY,
  SponsorName VARCHAR(100),
  StartDate DATE,
  EndDate DATE,
  FOREIGN KEY (SponsorName) REFERENCES Sponsors2(SponsorName)
  	ON DELETE CASCADE
);

CREATE TABLE Fund(
  SponsorID INTEGER,
  TeamName VARCHAR(100),
  Amount INTEGER,
  PRIMARY KEY (SponsorID, TeamName), 
  FOREIGN KEY (SponsorID) REFERENCES Sponsors1(SponsorID)
  	ON DELETE CASCADE,
  FOREIGN KEY (TeamName) REFERENCES Team
    ON DELETE CASCADE
);

CREATE TABLE PitCrew (
  PitCrewID INT PRIMARY KEY,
  Role VARCHAR(100),
  FOREIGN KEY (PitCrewID) REFERENCES Employees(EmployeeID)
  	ON DELETE CASCADE
);

CREATE TABLE Constructor2 (
  ConstructorName VARCHAR(100) PRIMARY KEY,
  Country VARCHAR(100)
);

CREATE TABLE Constructor1 (
  ConstructorID INT PRIMARY KEY,
  ConstructorName VARCHAR(100),
  FOREIGN KEY (ConstructorName) REFERENCES Constructor2(ConstructorName)
  	ON DELETE CASCADE
);

CREATE TABLE Car2 (
  Model VARCHAR(100) PRIMARY KEY,
  EngineType VARCHAR(100),
  Weight FLOAT
);

CREATE TABLE Car1 (
  CarID VARCHAR(100) PRIMARY KEY,
  TeamName VARCHAR(100) NOT NULL,
  ConstructorID INT NOT NULL,
  Model VARCHAR(100),
  FOREIGN KEY (TeamName) REFERENCES Team(TeamName)
  	ON DELETE CASCADE,
  FOREIGN KEY (ConstructorID) REFERENCES Constructor1(ConstructorID)
  	ON DELETE CASCADE,
  FOREIGN KEY (Model) REFERENCES Car2(Model)
  	ON DELETE CASCADE
);

CREATE TABLE Fixes (
  PitCrewID INT,
  CarID VARCHAR(100),
  PRIMARY KEY (PitCrewID, CarID),
  FOREIGN KEY (PitCrewID) REFERENCES PitCrew(PitCrewID)
  	ON DELETE CASCADE,
  FOREIGN KEY (CarID) REFERENCES Car1(CarID)
  	ON DELETE CASCADE
);


-- INSERTS:

-- Team(TeamName, HQ, PrincipalID):
INSERT INTO Team
(TeamName, HQ, PrincipalID)
VALUES
('McLaren', 'Woking, England', 1);

INSERT INTO Team
(TeamName, HQ, PrincipalID)
VALUES
('Mercedes', 'Brackley, England', 2);

INSERT INTO Team
(TeamName, HQ, PrincipalID)
VALUES
('Ferrari', 'Maranello, Italy', 3);

INSERT INTO Team
(TeamName, HQ, PrincipalID)
VALUES
('Red Bull', 'Milton Keynes, England', 4);

INSERT INTO Team
(TeamName, HQ, PrincipalID)
VALUES
('Aston Martin', 'Silverstone, England', 5);



-- Employees(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName):
INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(1, 'Andrea Stella', 'Executive', 5500000, TO_DATE('13-DEC-2022', 'DD-MON-YYYY'), NULL, 'McLaren');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(2, 'Toto Wolff', 'Executive', 7500000, TO_DATE('01-JAN-2012', 'DD-MON-YYYY'), NULL, 'Mercedes');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(3, 'Frederic Vasseur', 'Executive', 5300000, TO_DATE('09-JAN-2023', 'DD-MON-YYYY'), NULL, 'Ferrari');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(4, 'Laurent Mekies', 'Executive', 1100000, TO_DATE('09-JULY-2025', 'DD-MON-YYYY'), NULL, 'Red Bull');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(5, 'Andy Cowell', 'Executive', 1000000, TO_DATE('10-JAN-2025', 'DD-MON-YYYY'), NULL, 'Aston Martin');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(6, 'Sophia Villa', 'Admin', 50000, TO_DATE('27-MAR-2018', 'DD-MON-YYYY'), NULL, 'McLaren');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(7, 'Cameron Hancock', 'Admin', 57000, TO_DATE('15-JUNE-2013', 'DD-MON-YYYY'), NULL, 'McLaren');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(8, 'Chris Valdez', 'Engineer', 72000, TO_DATE('30-NOV-2020', 'DD-MON-YYYY'), NULL, 'McLaren');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(9, 'Weston Huber', 'Engineer', 120000, TO_DATE('07-JAN-2013', 'DD-MON-YYYY'), NULL, 'McLaren');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(10, 'Adrian Roth', 'Operations', 62000, TO_DATE('13-APR-2021', 'DD-MON-YYYY'), NULL, 'McLaren');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(11, 'Theo Padilla', 'Admin', 62500, TO_DATE('23-JULY-2019', 'DD-MON-YYYY'), NULL, 'Mercedes');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(12, 'Willian Friedman', 'Engineer', 140000, TO_DATE('01-FEB-2017', 'DD-MON-YYYY'), NULL, 'Mercedes');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(13, 'Shane Day', 'Engineer', 90000, TO_DATE('19-MAY-2017', 'DD-MON-YYYY'), NULL, 'Mercedes');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(14, 'Dani Copeland', 'Engineer', 155000, TO_DATE('28-FEB-2021', 'DD-MON-YYYY'), NULL, 'Mercedes');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(15, 'Jamie Carillo', 'Operations', 69000, TO_DATE('01-FEB-2017', 'DD-MON-YYYY'), NULL, 'Mercedes');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(16, 'Jess Garner', 'Admin', 88000, TO_DATE('01-JAN-2015', 'DD-MON-YYYY'), NULL, 'Ferrari');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(17, 'Rick Buckley', 'Engineer', 90000, TO_DATE('22-MAR-2015', 'DD-MON-YYYY'), NULL, 'Ferrari');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(18, 'Cliff Adkins', 'Engineer', 120000, TO_DATE('03-AUG-2023', 'DD-MON-YYYY'), NULL, 'Ferrari');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(19, 'Theo Mosley', 'Operations', 73000, TO_DATE('13-OCT-2022', 'DD-MON-YYYY'), NULL, 'Ferrari');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(20, 'Bea Short', 'Operations', 100000, TO_DATE('21-NOV-2014', 'DD-MON-YYYY'), NULL, 'Ferrari');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(21, 'Basil Han', 'Admin', 54000, TO_DATE('30-OCT-2012', 'DD-MON-YYYY'), NULL, 'Red Bull');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(22, 'Elba Duncan', 'Admin', 83000, TO_DATE('09-DEC-2018', 'DD-MON-YYYY'), NULL, 'Red Bull');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(23, 'Alejandra Leon', 'Engineer', 175000, TO_DATE('09-JUN-2013', 'DD-MON-YYYY'), NULL, 'Red Bull');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(24, 'Lori Jones', 'Engineer', 110000, TO_DATE('16-JULY-2015', 'DD-MON-YYYY'), NULL, 'Red Bull');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(25, 'Jack Khoff', 'Operations', 59000, TO_DATE('14-APR-2025', 'DD-MON-YYYY'), NULL, 'Red Bull');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(26, 'Lawrence Law', 'Admin', 99000, TO_DATE('27-OCT-2023', 'DD-MON-YYYY'), NULL, 'Aston Martin');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(27, 'Suzanne Knox', 'Admin', 75000, TO_DATE('20-MAR-2017', 'DD-MON-YYYY'), NULL, 'Aston Martin');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(28, 'Robin Kramer', 'Engineer', 120000, TO_DATE('21-NOV-2014', 'DD-MON-YYYY'), NULL, 'Aston Martin');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(29, 'Kermit Bail', 'Engineer', 110000, TO_DATE('11-MAY-2012', 'DD-MON-YYYY'), NULL, 'Aston Martin');

INSERT INTO Employees
(EmployeeID, Name, Dept, Pay, StartDate, EndDate, TeamName)
VALUES
(30, 'Javier Mccall', 'Operations', 70000, TO_DATE('18-NOV-2022', 'DD-MON-YYYY'), NULL, 'Aston Martin');



-- Principal(PrincipalID, FormerBackground):
INSERT INTO Principal
(PrincipalID, FormerBackground)
VALUES
(1, 'Engineer');

INSERT INTO Principal
(PrincipalID, FormerBackground)
VALUES
(2, 'Driver');

INSERT INTO Principal
(PrincipalID, FormerBackground)
VALUES
(3, 'Principal');

INSERT INTO Principal
(PrincipalID, FormerBackground)
VALUES
(4, 'CEO');

INSERT INTO Principal
(PrincipalID, FormerBackground)
VALUES
(5, 'Engineer');


-- PitCrew(PitCrewID, Role):
INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(8, 'Tyre Gunner');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(9, 'Tyre On');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(12, 'Tyre On');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(14, 'Tyre Off');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(17, 'Rear Jack');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(18, 'Tyre Gunner');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(23, 'Tyre Off');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(24, 'Tyre Gunner');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(28, 'Lollipop Man');

INSERT INTO PitCrew
(PitCrewID, Role)
VALUES
(29, 'Side Jack');



-- Sponsors2(SponsorName, Industry):
INSERT INTO Sponsors2
(SponsorName, Industry) 
VALUES 
('Adidas', 'Sports');

INSERT INTO Sponsors2
(SponsorName, Industry) 
VALUES 
('Puma', 'Sports');

INSERT INTO Sponsors2
(SponsorName, Industry) 
VALUES 
('Cash App', 'Banking');

INSERT INTO Sponsors2
(SponsorName, Industry) 
VALUES 
('Pirelli', 'Tires');

INSERT INTO Sponsors2
(SponsorName, Industry) 
VALUES 
('McDonalds', 'Food');



-- Sponsors1(SponsorID, SponsorName, StartDate, EndDate)
INSERT INTO Sponsors1
(SponsorID, SponsorName, StartDate, EndDate) 
VALUES 
(1, 'Adidas', TO_DATE('01-JAN-2022', 'DD-MON-YYYY'), TO_DATE('31-DEC-2024', 'DD-MON-YYYY'));

INSERT INTO Sponsors1
(SponsorID, SponsorName, StartDate, EndDate) 
VALUES 
(2, 'Puma', TO_DATE('01-JAN-2023', 'DD-MON-YYYY'), NULL);

INSERT INTO Sponsors1
(SponsorID, SponsorName, StartDate, EndDate) 
VALUES 
(3, 'Cash App', TO_DATE('01-MAY-2023', 'DD-MON-YYYY'), NULL);

INSERT INTO Sponsors1
(SponsorID, SponsorName, StartDate, EndDate) 
VALUES 
(4, 'Pirelli', TO_DATE('01-JAN-2023', 'DD-MON-YYYY'), NULL);

INSERT INTO Sponsors1
(SponsorID, SponsorName, StartDate, EndDate) 
VALUES 
(5, 'Pirelli', TO_DATE('01-AUG-2024', 'DD-MON-YYYY'), NULL);

INSERT INTO Sponsors1
(SponsorID, SponsorName, StartDate, EndDate) 
VALUES 
(6, 'Adidas', TO_DATE('01-AUG-2025', 'DD-MON-YYYY'), NULL);



-- Fund(SponsorID, TeamName, Amount)
INSERT INTO Fund
(SponsorID, TeamName, Amount)
VALUES
(1, 'McLaren', 8000000);

INSERT INTO Fund
(SponsorID, TeamName, Amount)
VALUES
(2, 'Mercedes', 3000000);

INSERT INTO Fund
(SponsorID, TeamName, Amount)
VALUES
(3, 'Ferrari', 12300000);

INSERT INTO Fund
(SponsorID, TeamName, Amount)
VALUES
(4, 'Aston Martin', 4500000);

INSERT INTO Fund
(SponsorID, TeamName, Amount)
VALUES
(5, 'Mercedes', 10000000);

INSERT INTO Fund
(SponsorID, TeamName, Amount)
VALUES
(6, 'Red Bull', 1000000);



-- Constructor2(ConstructorName, Country)
INSERT INTO Constructor2 VALUES
('Red Bull Racing', 'United Kingdom');

INSERT INTO Constructor2 VALUES
('Ferrari', 'Italy');

INSERT INTO Constructor2 VALUES
('Mercedes', 'United Kingdom');

INSERT INTO Constructor2 VALUES
('McLaren', 'United Kingdom');

INSERT INTO Constructor2 VALUES
('Aston Martin', 'United Kingdom');


-- Constructor1 (ConstructorID, ConstructorName)
INSERT INTO Constructor1 Values
(1, 'Red Bull Racing');

INSERT INTO Constructor1 Values
(2, 'Ferrari');

INSERT INTO Constructor1 Values
(3, 'Mercedes');

INSERT INTO Constructor1 Values
(4, 'McLaren');

INSERT INTO Constructor1 Values
(5, 'Aston Martin');


-- Car2(Model, EngineType, Weight)
INSERT INTO Car2 VALUES
('RB21', 'Honda RBPT V6 Turbo Hybrid', 800.0);

INSERT INTO Car2 VALUES
('SF25', 'Ferrari V6 Turbo Hybrid', 800.0);

INSERT INTO Car2 VALUES
('W16', 'Mercedes M16 E Performance', 800.0);

INSERT INTO Car2 VALUES
('MCL39', 'Mercedes M16 E Performance', 800.0);

INSERT INTO Car2 VALUES
('AMR25', 'Mercedes M16 E Performance', 800.0);


-- Car1(CarID, TeamName, ConstructorID, Model)
INSERT INTO Car1 VALUES
('RB21-1', 'Red Bull', 1, 'RB21');

INSERT INTO Car1 VALUES
('RB21-2', 'Red Bull', 1, 'RB21');

INSERT INTO Car1 VALUES
('SF25-1', 'Ferrari', 2, 'SF25');

INSERT INTO Car1 VALUES
('SF25-2', 'Ferrari', 2, 'SF25');

INSERT INTO Car1 VALUES
('W16-1', 'Mercedes', 3, 'W16');

INSERT INTO Car1 VALUES
('W16-2', 'Mercedes', 3, 'W16');

INSERT INTO Car1 VALUES
('MCL39-1', 'McLaren', 4, 'MCL39');

INSERT INTO Car1 VALUES
('MCL39-2', 'McLaren', 4, 'MCL39');

INSERT INTO Car1 VALUES
('AMR25-1', 'Aston Martin', 5, 'AMR25');

INSERT INTO Car1 VALUES
('AMR25-2', 'Aston Martin', 5, 'AMR25');


-- Fixes(PitCrewID, CarID)
INSERT INTO Fixes VALUES
(8, 'RB21-1');

INSERT INTO Fixes VALUES
(9, 'SF25-2');

INSERT INTO Fixes VALUES
(12, 'W16-2');

INSERT INTO Fixes VALUES
(14, 'MCL39-2');

INSERT INTO Fixes VALUES
(17, 'AMR25-2');

INSERT INTO Fixes VALUES
(18, 'RB21-2');

INSERT INTO Fixes VALUES
(23, 'SF25-1');

INSERT INTO Fixes VALUES
(24, 'MCL39-1');

INSERT INTO Fixes VALUES
(28, 'AMR25-1');

INSERT INTO Fixes VALUES
(29, 'W16-1');



-- Drivers4(Name, Nationality)
INSERT INTO Drivers4 VALUES
('Max Verstappen', 'Netherlands');

INSERT INTO Drivers4 VALUES
('Yuki Tsunoda', 'Japan');

INSERT INTO Drivers4 VALUES
('Charles Leclerc', 'Monaco');

INSERT INTO Drivers4 VALUES
('Lewis Hamilton', 'United Kingdom');

INSERT INTO Drivers4 VALUES
('Lando Norris', 'United Kingdom');

INSERT INTO Drivers4 VALUES
('Oscar Piastri', 'Australia');

INSERT INTO Drivers4 VALUES
('George Russell', 'United Kingdom');

INSERT INTO Drivers4 VALUES
('Kimi Antonelli', 'Italy');

INSERT INTO Drivers4 VALUES
('Fernando Alonso', 'Spain');

INSERT INTO Drivers4 VALUES
('Lance Stroll', 'Canada');

INSERT INTO Drivers4 VALUES
('Liam Lawson', 'New Zealand');

INSERT INTO Drivers4 VALUES
('Jack Doohan', 'Australia');

INSERT INTO Drivers4 VALUES
('Frederik Vesti', 'Denmark');

INSERT INTO Drivers4 VALUES
('Zhou Guanyu', 'China');

INSERT INTO Drivers4 VALUES
('Antonio Giovinazzi', 'Italy');


-- Drivers2(ExperienceYears, RookieStatus)
INSERT INTO Drivers2 VALUES
(10, 0);

INSERT INTO Drivers2 VALUES
(5, 0);

INSERT INTO Drivers2 VALUES
(7, 0);

INSERT INTO Drivers2 VALUES
(18, 0);

INSERT INTO Drivers2 VALUES
(6, 0);

INSERT INTO Drivers2 VALUES
(0, 1);

INSERT INTO Drivers2 VALUES
(24, 0);

INSERT INTO Drivers2 VALUES
(8, 0);

INSERT INTO Drivers2 VALUES
(2, 0);

INSERT INTO Drivers2 VALUES
(1, 1);


-- Drivers3(DriverID, ExperienceYears, StartDate, EndDate, TeamName, DriverName)
INSERT INTO Drivers3 VALUES
(1, 10, TO_DATE('15-MAR-2015', 'DD-MON-YYYY'), NULL, 'Red Bull', 'Max Verstappen');

INSERT INTO Drivers3 VALUES
(2, 5, TO_DATE('28-MAR-2021', 'DD-MON-YYYY'), NULL, 'Red Bull', 'Yuki Tsunoda');

INSERT INTO Drivers3 VALUES
(3, 7, TO_DATE('25-MAR-2018', 'DD-MON-YYYY'), NULL, 'Ferrari', 'Charles Leclerc');

INSERT INTO Drivers3 VALUES
(4, 18, TO_DATE('18-MAR-2007', 'DD-MON-YYYY'), NULL, 'Ferrari', 'Lewis Hamilton');

INSERT INTO Drivers3 VALUES
(5, 6, TO_DATE('17-MAR-2019', 'DD-MON-YYYY'), NULL, 'McLaren', 'Lando Norris');

INSERT INTO Drivers3 VALUES
(6, 2, TO_DATE('05-MAR-2023', 'DD-MON-YYYY'), NULL, 'McLaren', 'Oscar Piastri');

INSERT INTO Drivers3 VALUES
(7, 7, TO_DATE('26-MAR-2018', 'DD-MON-YYYY'), NULL, 'Mercedes', 'George Russell');

INSERT INTO Drivers3 VALUES
(8, 0, TO_DATE('02-MAR-2025', 'DD-MON-YYYY'), NULL, 'Mercedes', 'Kimi Antonelli');

INSERT INTO Drivers3 VALUES
(9, 24, TO_DATE('04-MAR-2001', 'DD-MON-YYYY'), NULL, 'Aston Martin', 'Fernando Alonso');

INSERT INTO Drivers3 VALUES
(10, 8, TO_DATE('25-JUN-2017', 'DD-MON-YYYY'), NULL, 'Aston Martin', 'Lance Stroll');

INSERT INTO Drivers3 VALUES
(11, 1, TO_DATE('01-SEP-2024', 'DD-MON-YYYY'), NULL, 'Red Bull', 'Liam Lawson');

INSERT INTO Drivers3 VALUES
(12, 0, TO_DATE('01-FEB-2025', 'DD-MON-YYYY'), NULL, 'Mercedes', 'Jack Doohan');

INSERT INTO Drivers3 VALUES
(13, 1, TO_DATE('01-FEB-2024', 'DD-MON-YYYY'), NULL, 'Mercedes', 'Frederik Vesti');

INSERT INTO Drivers3 VALUES
(14, 0, TO_DATE('05-FEB-2025', 'DD-MON-YYYY'), NULL, 'Ferrari', 'Zhou Guanyu');

INSERT INTO Drivers3 VALUES
(15, 1, TO_DATE('01-DEC-2016', 'DD-MON-YYYY'), NULL, 'Ferrari', 'Antonio Giovinazzi');


-- Main(MainDriverID, RaceWins, ChampionshipPoints)
INSERT INTO Main VALUES
(1, 30, 495);

INSERT INTO Main VALUES
(2, 1, 95);

INSERT INTO Main VALUES
(3, 6, 210);

INSERT INTO Main VALUES
(4, 103, 953);

INSERT INTO Main VALUES
(5, 7, 220);

INSERT INTO Main VALUES
(6, 2, 45);

INSERT INTO Main VALUES
(7, 2, 78);

INSERT INTO Main VALUES
(8, 0, 15);

INSERT INTO Main VALUES
(9, 32, 389);

INSERT INTO Main VALUES
(10, 1, 34);


-- Reserve(ReserveDriverID, PracticeSessionNum)
INSERT INTO Reserve VALUES
(11, 6);

INSERT INTO Reserve VALUES
(12, 3);

INSERT INTO Reserve VALUES
(13, 1);

INSERT INTO Reserve VALUES
(14, 3);

INSERT INTO Reserve VALUES
(15, 10);

-- Race2(RaceType, Prize)
INSERT INTO Race2 VALUES
('Grand Prix', 'P1 - $600000');

INSERT INTO Race2 VALUES
('Sprint Race', 'P2 - $242500');

INSERT INTO Race2 VALUES
('Qualifying', 'Q1');

INSERT INTO Race2 VALUES
('Practice Session', '$5000');

INSERT INTO Race2 VALUES
('Pre-Season Testing', '$0');


-- Track2(City, Country)
INSERT INTO Track2 VALUES
('Monte Carlo', 'Monaco');

INSERT INTO Track2 VALUES
('Silverstone', 'United Kingdom');

INSERT INTO Track2 VALUES
('Monza', 'Italy');

INSERT INTO Track2 VALUES
('Spa', 'Belgium');

INSERT INTO Track2 VALUES
('Austin', 'USA');

INSERT INTO Track2 VALUES
('Marina Bay', 'Singapore');

INSERT INTO Track2 VALUES
('Melbourne', 'Australia');


-- Track1(TrackName, City, Length)
INSERT INTO Track1 VALUES
('Silverstone Circuit', 'Silverstone', 5.891);

INSERT INTO Track1 VALUES
('Circuit de Monaco', 'Monte Carlo', 3.337);

INSERT INTO Track1 VALUES
('Autodromo Nazionale Monza', 'Monza', 5.793);

INSERT INTO Track1 VALUES
('Circuit de Spa-Francorchamps', 'Spa', 7.004);

INSERT INTO Track1 VALUES
('Marina Bay Street Circuit', 'Marina Bay', 4.927);

INSERT INTO Track1 VALUES
('Circuit of the Americas', 'Austin', 5.514);

INSERT INTO Track1 VALUES
('Albert Park Circuit', 'Melbourne', 5.278);


-- Race1(RaceName, RaceDate, TrackName, RaceType)
INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('United States GP', TO_DATE('19-OCT-2025', 'DD-MON-YYYY'), 'Circuit of the Americas', 'Grand Prix');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('Singapore Qualifiers', TO_DATE('11-APR-2025', 'DD-MON-YYYY'), 'Marina Bay Street Circuit', 'Qualifying');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('British Qualifiers', TO_DATE('02-FEB-2025', 'DD-MON-YYYY'), 'Silverstone Circuit', 'Qualifying');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('Belgium Practice Session', TO_DATE('30-MAR-2025', 'DD-MON-YYYY'), 'Circuit de Spa-Francorchamps', 'Practice Session');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('Belgian Grand Prix', TO_DATE('25-AUG-2025', 'DD-MON-YYYY'), 'Circuit de Spa-Francorchamps', 'Grand Prix');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('Australian Grand Prix', TO_DATE('16-MAR-2025', 'DD-MON-YYYY'), 'Albert Park Circuit', 'Practice Session');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('Monaco Grand Prix', TO_DATE('28-MAY-2025', 'DD-MON-YYYY'), 'Circuit de Monaco', 'Grand Prix');

INSERT INTO Race1 (RaceName, RaceDate, TrackName, RaceType) VALUES
('Italian Grand Prix', TO_DATE('07-SEP-2025', 'DD-MON-YYYY'), 'Autodromo Nazionale Monza', 'Grand Prix');


-- CompetesIn(DriverID, RaceName, RaceDate, TrackName, TotalRaceTime(s), FastestLapTime(s))
INSERT INTO CompetesIn
(DriverID, RaceName, RaceDate, TrackName, TotalRaceTime, FastestLapTime)
VALUES
(1, 'British Qualifiers', TO_DATE('02-FEB-2025', 'DD-MON-YYYY'), 'Silverstone Circuit', 7254.32, 93.45);

INSERT INTO CompetesIn
(DriverID, RaceName, RaceDate, TrackName, TotalRaceTime, FastestLapTime)
VALUES
(2, 'Monaco Grand Prix', TO_DATE('28-MAY-2025', 'DD-MON-YYYY'), 'Circuit de Monaco', 7073.89, 95.22);

INSERT INTO CompetesIn
(DriverID, RaceName, RaceDate, TrackName, TotalRaceTime, FastestLapTime)
VALUES
(3, 'Italian Grand Prix', TO_DATE('07-SEP-2025', 'DD-MON-YYYY'), 'Autodromo Nazionale Monza', 6958.77, 88.66);

INSERT INTO CompetesIn
(DriverID, RaceName, RaceDate, TrackName, TotalRaceTime, FastestLapTime)
VALUES
(4, 'Belgian Grand Prix', TO_DATE('25-AUG-2025', 'DD-MON-YYYY'), 'Circuit de Spa-Francorchamps', 7382.39, 91.84);

INSERT INTO CompetesIn
(DriverID, RaceName, RaceDate, TrackName, TotalRaceTime, FastestLapTime)
VALUES
(5, 'Australian Grand Prix', TO_DATE('16-MAR-2025', 'DD-MON-YYYY'), 'Albert Park Circuit', 7411.56, 94.71);