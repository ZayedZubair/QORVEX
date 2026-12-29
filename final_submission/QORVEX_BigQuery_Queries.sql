SELECT
  COUNT(*) AS total_transactions
FROM
  `bda-qorvex-518912.sales_dw.ev_transactions`;


  SELECT
  Station_Name,
  City,
  COUNT(*) AS total_sessions
FROM
  `bda-qorvex-518912.sales_dw.ev_transactions`
GROUP BY
  Station_Name, City
ORDER BY
  total_sessions DESC
LIMIT 10;

SELECT
  COUNT(*) AS total_sessions,
  ROUND(SUM(SAFE_CAST(Energy__kWh_ AS FLOAT64)), 2) AS total_energy_kwh,
  ROUND(AVG(SAFE_CAST(Energy__kWh_ AS FLOAT64)), 2) AS average_energy_kwh
FROM
  `bda-qorvex-518912.sales_dw.ev_transactions`;

  SELECT
  Port_Type,
  COUNT(*) AS total_sessions,
  ROUND(SUM(SAFE_CAST(Energy__kWh_ AS FLOAT64)), 2) AS total_energy_kwh
FROM
  `bda-qorvex-518912.sales_dw.ev_transactions`
GROUP BY
  Port_Type
ORDER BY
  total_sessions DESC;

  SELECT
  COUNT(*) AS total_records,
  COUNTIF(Station_Name IS NULL OR TRIM(Station_Name) = '') AS missing_station_names,
  COUNTIF(Energy__kWh_ IS NULL OR TRIM(Energy__kWh_) = '') AS missing_energy_values,
  COUNTIF(LOWER(TRIM(Zero_Energy_Flag)) IN ('true', '1', 'yes')) AS zero_energy_records,
  COUNTIF(LOWER(TRIM(Negative_Energy_Flag)) IN ('true', '1', 'yes')) AS negative_energy_records,
  COUNTIF(LOWER(TRIM(Duplicate_Session_Flag)) IN ('true', '1', 'yes')) AS duplicate_records
FROM
  `bda-qorvex-518912.sales_dw.ev_transactions`;