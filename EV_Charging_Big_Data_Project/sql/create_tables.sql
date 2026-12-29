-- PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 2 / PART 7 CODE HERE]
-- QORVEX — Intelligence in Every Charge.
-- Relational Database Schema (MySQL Community Server / Standard SQL Reference)
--
-- IMPORTANT KEY DESIGN NOTE (Verified from Stage 1 Live Audit):
--   Legacy `ObjectID` resets inside the City of Boulder dataset
--   (e.g., ObjectId2 = 148136 has ObjectID = '77941').
--   Therefore, `ObjectId2` is used as the primary key of EV_Charging_Sessions,
--   and `Station_Name` (50 verified unique stations) is the natural join key
--   to Station_Information.

CREATE DATABASE IF NOT EXISTS ev_charging_dw;
USE ev_charging_dw;

-- 1. Lookup Table: Station_Information (50 verified stations)
CREATE TABLE IF NOT EXISTS Station_Information (
    Station_Name          VARCHAR(100)  NOT NULL,
    Station_Operator      VARCHAR(40)   NOT NULL,
    Address               VARCHAR(150)  NOT NULL,
    City                  VARCHAR(50)   NOT NULL DEFAULT 'Boulder',
    State_Province        VARCHAR(50)   NOT NULL DEFAULT 'Colorado',
    Zip_Postal_Code       VARCHAR(15)   NOT NULL,
    Port_Type             VARCHAR(30)   NOT NULL DEFAULT 'Level 2',
    Latitude              DECIMAL(9,6)  NULL COMMENT 'Nullable: not in raw FeatureServer; label if geocoded/simulated',
    Longitude             DECIMAL(9,6)  NULL COMMENT 'Nullable: not in raw FeatureServer; label if geocoded/simulated',
    Is_Coord_Simulated    TINYINT(1)    NOT NULL DEFAULT 0,
    Data_Source_Type      VARCHAR(40)   NOT NULL DEFAULT 'Original_Derived_Lookup',
    PRIMARY KEY (Station_Name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Lookup Table: Charging_Tariff_Information (Hypothetical PKR schedule - pending approval)
CREATE TABLE IF NOT EXISTS Charging_Tariff_Information (
    Tariff_Period_Code              VARCHAR(30)   NOT NULL,
    Period_Description              VARCHAR(100)  NOT NULL,
    Start_Hour_Inclusive            TINYINT       NOT NULL,
    End_Hour_Exclusive              TINYINT       NOT NULL,
    Electricity_Tariff_PKR_per_kWh  DECIMAL(10,2) NOT NULL,
    Operating_Cost_PKR_per_kWh      DECIMAL(10,2) NOT NULL,
    Is_Tariff_Simulated             TINYINT(1)    NOT NULL DEFAULT 1,
    Is_Operating_Cost_Simulated     TINYINT(1)    NOT NULL DEFAULT 1,
    Approval_Status                 VARCHAR(40)   NOT NULL DEFAULT 'Pending_Instructor_Approval',
    PRIMARY KEY (Tariff_Period_Code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Main Fact Table: EV_Charging_Sessions
CREATE TABLE IF NOT EXISTS EV_Charging_Sessions (
    ObjectId2                       INT           NOT NULL,
    Legacy_ObjectID                 VARCHAR(30)   NULL,
    Station_Name                    VARCHAR(100)  NOT NULL,
    Start_Timestamp                 DATETIME      NOT NULL,
    End_Timestamp                   DATETIME      NULL,
    Start_Time_Zone                 VARCHAR(10)   NOT NULL,
    End_Time_Zone                   VARCHAR(10)   NULL,
    Total_Duration_hh_mm_ss         VARCHAR(20)   NULL,
    Charging_Time_hh_mm_ss          VARCHAR(20)   NULL,
    Duration_Hours_Calc             DECIMAL(10,3) NULL,
    Energy_Consumed_kWh             DECIMAL(12,4) NOT NULL,
    GHG_Savings_kg                  DECIMAL(12,4) NULL COMMENT 'Leakage risk: exclude from Energy ML features',
    Gasoline_Savings_gal            DECIMAL(12,4) NULL COMMENT 'Leakage risk: exclude from Energy ML features',
    Port_Type                       VARCHAR(30)   NOT NULL,
    Tariff_Period_Code              VARCHAR(30)   NULL,
    Electricity_Tariff_PKR_per_kWh  DECIMAL(10,2) NULL,
    Operating_Cost_PKR_per_kWh      DECIMAL(10,2) NULL,
    Revenue_PKR                     DECIMAL(14,2) NULL,
    Electricity_Cost_PKR            DECIMAL(14,2) NULL,
    Profit_PKR                      DECIMAL(14,2) NULL,
    Is_Tariff_Simulated             TINYINT(1)    NOT NULL DEFAULT 0,
    Is_Operating_Cost_Simulated     TINYINT(1)    NOT NULL DEFAULT 0,
    Is_Comment_Simulated            TINYINT(1)    NOT NULL DEFAULT 0,
    Customer_Comment                TEXT          NULL,
    Synthetic_Rating                TINYINT       NULL,
    Data_Source_Type                VARCHAR(50)   NOT NULL DEFAULT 'Original_Cleaned',
    PRIMARY KEY (ObjectId2),
    CONSTRAINT fk_sessions_station
        FOREIGN KEY (Station_Name) REFERENCES Station_Information(Station_Name),
    CONSTRAINT fk_sessions_tariff
        FOREIGN KEY (Tariff_Period_Code) REFERENCES Charging_Tariff_Information(Tariff_Period_Code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Derived Table: Station_Hour_Demand (Primary unit of charging demand)
CREATE TABLE IF NOT EXISTS Station_Hour_Demand (
    Station_Name               VARCHAR(100)  NOT NULL,
    Demand_Date                DATE          NOT NULL,
    Demand_Hour                TINYINT       NOT NULL,
    Total_Sessions             INT           NOT NULL,
    Total_Energy_kWh           DECIMAL(14,4) NOT NULL,
    Avg_Energy_per_Session     DECIMAL(12,4) NOT NULL,
    Max_Energy_kWh             DECIMAL(12,4) NOT NULL,
    Active_Sessions            INT           NOT NULL,
    P33_Threshold_Train_kWh    DECIMAL(12,4) NULL,
    P67_Threshold_Train_kWh    DECIMAL(12,4) NULL,
    Charging_Demand_Category   VARCHAR(20)   NULL,
    Data_Split                 VARCHAR(10)   NULL,
    PRIMARY KEY (Station_Name, Demand_Date, Demand_Hour),
    CONSTRAINT fk_demand_station
        FOREIGN KEY (Station_Name) REFERENCES Station_Information(Station_Name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
