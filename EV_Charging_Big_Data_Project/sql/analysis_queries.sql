-- PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 2 CODE HERE]
-- Part 2 (Steps 2.5, 2.6, 2.7): Spark SQL Analysis, Window Functions & Joins
-- Views registered in notebooks/04_SQL_Analysis.ipynb:
--   ev_sessions   (cleaned EV sessions table)
--   stations_dim  (50-row Station_Information lookup table)

-- ==================== STEP 2.5: CORE SQL ====================

-- 1. SELECT, WHERE, ORDER BY: Top 15 high-energy sessions in ZIP 80302
SELECT
    ObjectId2,
    Station_Name_Clean,
    Start_Timestamp,
    Energy_kWh,
    Zip_Postal_Code
FROM ev_sessions
WHERE Zip_Postal_Code = '80302' AND Energy_kWh > 15
ORDER BY Energy_kWh DESC
LIMIT 15;

-- 2. CASE expression: classify session energy bands with documented thresholds
SELECT
    CASE
        WHEN Energy_kWh = 0 THEN 'Zero (0 kWh)'
        WHEN Energy_kWh <= 5 THEN 'Small (0-5 kWh)'
        WHEN Energy_kWh <= 15 THEN 'Medium (5-15 kWh)'
        ELSE 'Large (>15 kWh)'
    END AS Energy_Band,
    COUNT(*) AS Sessions,
    ROUND(SUM(Energy_kWh), 2) AS Total_kWh,
    ROUND(AVG(Energy_kWh), 4) AS Avg_kWh
FROM ev_sessions
GROUP BY 1
ORDER BY Sessions DESC;

-- 3. Subquery: stations whose average energy exceeds overall network average
SELECT
    Station_Name_Clean,
    COUNT(*) AS Sessions,
    ROUND(AVG(Energy_kWh), 4) AS Station_Avg_kWh
FROM ev_sessions
GROUP BY Station_Name_Clean
HAVING AVG(Energy_kWh) > (SELECT AVG(Energy_kWh) FROM ev_sessions)
ORDER BY Station_Avg_kWh DESC;

-- 4. HAVING: active stations with at least 1,000 sessions and >10,000 total kWh
SELECT
    Station_Name_Clean,
    Station_Operator,
    COUNT(*) AS Sessions,
    ROUND(SUM(Energy_kWh), 2) AS Total_kWh
FROM ev_sessions
GROUP BY Station_Name_Clean, Station_Operator
HAVING COUNT(*) >= 1000 AND SUM(Energy_kWh) > 10000
ORDER BY Total_kWh DESC;

-- ==================== STEP 2.6: WINDOW FUNCTIONS ====================

-- Monthly station energy table used for window functions
WITH monthly_station AS (
    SELECT
        Station_Name_Clean,
        Station_Operator,
        DATE_FORMAT(Start_Timestamp, 'yyyy-MM') AS YearMonth,
        COUNT(*) AS Sessions,
        ROUND(SUM(Energy_kWh), 2) AS Monthly_kWh
    FROM ev_sessions
    GROUP BY Station_Name_Clean, Station_Operator, DATE_FORMAT(Start_Timestamp, 'yyyy-MM')
)
SELECT
    Station_Name_Clean,
    Station_Operator,
    YearMonth,
    Monthly_kWh,
    RANK()       OVER (ORDER BY Monthly_kWh DESC) AS Global_Rank,
    RANK()       OVER (PARTITION BY Station_Operator ORDER BY Monthly_kWh DESC) AS Operator_Rank,
    DENSE_RANK() OVER (PARTITION BY Station_Operator ORDER BY Monthly_kWh DESC) AS Operator_Dense_Rank,
    ROW_NUMBER() OVER (PARTITION BY Station_Name_Clean ORDER BY YearMonth) AS Station_Month_Num,
    LAG(Monthly_kWh, 1)  OVER (PARTITION BY Station_Name_Clean ORDER BY YearMonth) AS Prev_Month_kWh,
    LEAD(Monthly_kWh, 1) OVER (PARTITION BY Station_Name_Clean ORDER BY YearMonth) AS Next_Month_kWh,
    ROUND(SUM(Monthly_kWh) OVER (
        PARTITION BY Station_Name_Clean
        ORDER BY YearMonth
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ), 2) AS Running_Total_Station_kWh,
    ROUND(SUM(Monthly_kWh) OVER (
        ORDER BY YearMonth, Station_Name_Clean
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ), 2) AS Running_Total_Network_kWh
FROM monthly_station
ORDER BY Station_Name_Clean, YearMonth;

-- ==================== STEP 2.7: ALL 5 JOINS ====================

-- INNER JOIN
SELECT COUNT(*) AS inner_join_rows
FROM ev_sessions s
INNER JOIN stations_dim d ON s.Station_Name_Clean = d.Station_Name;

-- LEFT JOIN
SELECT COUNT(*) AS left_join_rows
FROM ev_sessions s
LEFT JOIN stations_dim d ON s.Station_Name_Clean = d.Station_Name;

-- RIGHT JOIN
SELECT COUNT(*) AS right_join_rows
FROM ev_sessions s
RIGHT JOIN stations_dim d ON s.Station_Name_Clean = d.Station_Name;

-- FULL OUTER JOIN
SELECT COUNT(*) AS full_join_rows
FROM ev_sessions s
FULL OUTER JOIN stations_dim d ON s.Station_Name_Clean = d.Station_Name;

-- LEFT ANTI JOIN (sessions with no matching station record)
SELECT s.Station_Name_Clean, COUNT(*) AS Unmatched_Sessions
FROM ev_sessions s
LEFT ANTI JOIN stations_dim d ON s.Station_Name_Clean = d.Station_Name
GROUP BY s.Station_Name_Clean;
