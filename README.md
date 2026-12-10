# Compact Weather Card
A custom weather card for [Home Assistant](https://www.home-assistant.io/).

## How to Install
1. Open the "Marketplace" from Home Assistant Settings.
2. Choose the "Add from link" option in the top right and add "https://github.com/colino17/compact-weather-card"
3. Install the newly added card in the same manner as any other Marketplace item.

## How to Configure
All settings can be configured via the UI, or via YAML. An example of the latter is below:

```yaml
type: custom:complex-climate-card
# TITLE IS OPTIONAL
title: Climate
# CHOOSE EITHER "bright" (DEFAULT) OR "soft" THEMING FOR PILLS
pill_style: bright
# PROVIDE CLIMATE ENTITIES
entities:
  - entity: climate.downstairs
    name: Downstairs
  - entity: climate.upstairs
    name: Living Room
    # HVAC MODES TO DISPLAY (DEFAULTS TO ALL)
    hvac_modes: [off, heat, cool, dry]
    # HIDE OR SHOW FAN MODES (DEFAULTS TO TRUE)
    show_fan: false
```

## Screenshots
<img width="548" height="382" alt="Screenshot_2026-12-09_22-00-26" src="https://github.com/user-attachments/assets/8d0adc85-0708-4710-9f87-7aea158f851d" />

## Disclosure
Claude was heavily used to assist the development of the subject code.
