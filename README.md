# Compact Weather Card
A custom weather card for [Home Assistant](https://www.home-assistant.io/).

## How to Install
1. Open the "Marketplace" from Home Assistant Settings.
2. Choose the "Add from link" option in the top right and add "https://github.com/colino17/compact-weather-card"
3. Install the newly added card in the same manner as any other Marketplace item.

## How to Configure
All settings can be configured via the UI, or via YAML. An example of the latter is below:

```yaml
type: custom:compact-weather-card
# PROVIDE MAIN WEATHER ENTITY
entity: weather.forecast_home
name: Home
show_name: true
# PROVIDE EXTRA SENSOR ENTITIES
temperature: sensor.outside_temperature
feels_like: sensor.perceived_outside_temperature
precipitation: sensor.outside_precipitation
# CHOOSE "both", "daily", "hourly" OR "none"
forecast: both
default_forecast: daily
# CHOOSE "strip" OR "list"
forecast_layout: strip
forecast_days: 6
forecast_hours: 6
show_humidity: true
show_wind: true
# CHOOSE EITHER "bright" (DEFAULT) OR "soft" THEMING FOR PILLS
pill_style: bright
```

## Screenshots
<img width="548" height="382" alt="Screenshot_2026-12-09_22-00-26" src="https://github.com/user-attachments/assets/8d0adc85-0708-4710-9f87-7aea158f851d" />

## Disclosure
Claude was heavily used to assist the development of the subject code.
