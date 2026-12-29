-- PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 3 CODE HERE]
-- Google BigQuery SQL Scripts (Steps 3.8, 3.9, 3.10 + Custom EV Query)
--
-- IMPORTANT (Teacher Requirement):
--   Do NOT substitute EV data for the required public taxi exercises!
--   Replace the date window below ('2018-01-01' to '2018-02-01') with the
--   EXACT 2018 month assigned by Instructor Faiza Bibi.
--   Record REAL BigQuery Job IDs from your own BigQuery Console after running.
--
-- Public Table: `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
-- Free Sandbox Notice: Always filter on `pickup_datetime` to keep bytes scanned small!

-- ==================== STEP 3.8: TAXI BASICS (QUERIES 1–4) ====================

-- Query 1: Total trips, average distance, total revenue in assigned 2018 month
SELECT
    COUNT(*) AS total_trips,
    ROUND(AVG(trip_distance), 2) AS avg_distance_miles,
    ROUND(SUM(total_amount), 2) AS total_fare_revenue_usd
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01');

-- Query 2: Trip counts and average fare by payment type
SELECT
    payment_type,
    COUNT(*) AS trips,
    ROUND(AVG(fare_amount), 2) AS avg_fare_usd,
    ROUND(AVG(tip_amount), 2) AS avg_tip_usd
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01')
GROUP BY payment_type
ORDER BY trips DESC;

-- Query 3: Trips by hour of day (peak demand hours)
SELECT
    EXTRACT(HOUR FROM pickup_datetime) AS pickup_hour,
    COUNT(*) AS trips,
    ROUND(AVG(trip_distance), 2) AS avg_distance_miles
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01')
GROUP BY pickup_hour
ORDER BY pickup_hour;

-- Query 4: Daily trip trend & average passenger count
SELECT
    DATE(pickup_datetime) AS trip_date,
    COUNT(*) AS trips,
    ROUND(AVG(passenger_count), 2) AS avg_passengers,
    ROUND(SUM(total_amount), 2) AS daily_revenue_usd
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01')
GROUP BY trip_date
ORDER BY trip_date;

-- ==================== STEP 3.9: LOCATION & FARE (QUERIES 5–7) ====================

-- Query 5: Top 10 pickup location IDs by trip count and revenue
SELECT
    pickup_location_id,
    COUNT(*) AS trips,
    ROUND(SUM(total_amount), 2) AS total_revenue_usd,
    ROUND(AVG(total_amount), 2) AS avg_total_usd
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01')
GROUP BY pickup_location_id
ORDER BY trips DESC
LIMIT 10;

-- Query 6: Top 10 pickup -> dropoff location pairs by total fare
SELECT
    pickup_location_id,
    dropoff_location_id,
    COUNT(*) AS trips,
    ROUND(AVG(trip_distance), 2) AS avg_miles,
    ROUND(AVG(fare_amount), 2) AS avg_fare_usd
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01')
GROUP BY pickup_location_id, dropoff_location_id
HAVING COUNT(*) >= 50
ORDER BY trips DESC
LIMIT 10;

-- Query 7: Fare per mile & tip percentage by distance bucket
SELECT
    CASE
        WHEN trip_distance < 2 THEN 'Short (<2 mi)'
        WHEN trip_distance < 5 THEN 'Medium (2-5 mi)'
        WHEN trip_distance < 10 THEN 'Long (5-10 mi)'
        ELSE 'Very Long (10+ mi)'
    END AS distance_bucket,
    COUNT(*) AS trips,
    ROUND(AVG(SAFE_DIVIDE(fare_amount, NULLIF(trip_distance, 0))), 2) AS avg_fare_per_mile,
    ROUND(AVG(SAFE_DIVIDE(tip_amount, NULLIF(fare_amount, 0))) * 100, 1) AS avg_tip_pct
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01')
  AND trip_distance > 0
  AND fare_amount > 0
GROUP BY distance_bucket
ORDER BY trips DESC;

-- ==================== STEP 3.10: WINDOWS & ANOMALIES (QUERIES 8–10) ====================

-- Query 8: Daily rolling 7-day revenue & day-over-day LAG comparison
WITH daily_stats AS (
    SELECT
        DATE(pickup_datetime) AS trip_date,
        COUNT(*) AS trips,
        ROUND(SUM(total_amount), 2) AS daily_rev
    FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
    WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
      AND pickup_datetime <  TIMESTAMP('2018-02-01')
    GROUP BY trip_date
)
SELECT
    trip_date,
    trips,
    daily_rev,
    LAG(daily_rev, 1) OVER (ORDER BY trip_date) AS prev_day_rev,
    ROUND(AVG(daily_rev) OVER (ORDER BY trip_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS rolling_7d_avg_rev,
    RANK() OVER (ORDER BY daily_rev DESC) AS revenue_rank
FROM daily_stats
ORDER BY trip_date;

-- Query 9: Anomaly detection — negative fares, zero distance w/ charge, extreme speeds
SELECT
    COUNTIF(fare_amount < 0 OR total_amount < 0) AS negative_amount_rows,
    COUNTIF(trip_distance = 0 AND fare_amount > 0) AS zero_dist_positive_fare,
    COUNTIF(passenger_count = 0) AS zero_passenger_rows,
    COUNTIF(dropoff_datetime < pickup_datetime) AS end_before_start_rows,
    COUNTIF(SAFE_DIVIDE(trip_distance, NULLIF(TIMESTAMP_DIFF(dropoff_datetime, pickup_datetime, SECOND), 0) / 3600.0) > 100) AS over_100mph_anomalies
FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
  AND pickup_datetime <  TIMESTAMP('2018-02-01');

-- Query 10: Hourly revenue ranking per weekday
WITH hourly_wk AS (
    SELECT
        EXTRACT(DAYOFWEEK FROM pickup_datetime) AS dow,
        EXTRACT(HOUR FROM pickup_datetime) AS hr,
        ROUND(SUM(total_amount), 2) AS rev
    FROM `bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`
    WHERE pickup_datetime >= TIMESTAMP('2018-01-01')
      AND pickup_datetime <  TIMESTAMP('2018-02-01')
    GROUP BY dow, hr
)
SELECT
    dow, hr, rev,
    DENSE_RANK() OVER (PARTITION BY dow ORDER BY rev DESC) AS hr_rank_in_day
FROM hourly_wk
QUALIFY hr_rank_in_day <= 3
ORDER BY dow, hr_rank_in_day;

-- ==================== CUSTOM EV CHARGING QUERY (Step 3.10) ====================
-- Replace `your-project-id` with your own BigQuery sandbox project ID (bda-yourname)
-- Question: Which EV stations in our normalized `sales_dw` warehouse have the
-- highest share of zero-energy sessions (mirroring taxi zero-distance anomaly check)?
/*
SELECT
    s.Station_Name,
    COUNT(*) AS total_sessions,
    COUNTIF(SAFE_CAST(s.Energy__kWh_ AS FLOAT64) = 0) AS zero_energy_sessions,
    ROUND(
        SAFE_DIVIDE(
            COUNTIF(SAFE_CAST(s.Energy__kWh_ AS FLOAT64) = 0),
            COUNT(*)
        ) * 100, 1
    ) AS zero_energy_pct
FROM `your-project-id.sales_dw.fact_ev_sessions` s
GROUP BY s.Station_Name
ORDER BY zero_energy_pct DESC
LIMIT 10;
*/
