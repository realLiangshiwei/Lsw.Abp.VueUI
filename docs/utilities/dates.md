# Dates and time zones

A calendar date, a wall-clock time and an instant are different business values. Choose that meaning before selecting a picker, formatting a DTO or sending a timezone header. The framework preserves the transport value; it does not infer an appointment's intended timezone from its appearance.

## Choose the transport model

| Business value | Representation | Example |
| --- | --- | --- |
| Publication date or birthday | Date-only string | `2026-10-04` |
| Daily opening time | Time-only string | `09:30` |
| Local appointment to resolve in a named zone | Local date-time plus explicit zone | `2026-10-04T09:30`, `Asia/Shanghai` |
| A completed event's instant | Offset-bearing timestamp | `2026-10-04T01:30:00Z` |

Use the backend DTO contract consistently. An optional value may be null or absent according to that contract; an empty UI control should not silently become the current date. Do not convert a date-only field to a Date just to satisfy a component model.

For local appointments, the backend/business rule must resolve nonexistent or repeated daylight-saving times. A timezone offset describes one instant's offset; a named zone also carries rules needed for recurring/future wall-clock scheduling.

## Picker models and conversion ownership

[AbpDatePicker](/components/date-picker) uses string/null models. Date, time and local date-time controls express their corresponding input values; the component does not resolve a local appointment into UTC. Its visual locale does not change the transport semantics.

Convert only where the application can identify the intended source zone and backend requirement. Calling `toISOString()` on a Date created from a local date-time can apply the browser's zone, which may differ from the appointment's zone. Preserve the explicit zone where the business model needs it.

Validate requiredness, range and business relationships with the form/backend contract. A formatted label is not a value to send back to the API.

## Format without changing the business value

<<< ../examples/date-display.ts

Put this helper in an application utility file. `formatInstant` expects a valid offset-bearing timestamp and an intentional display zone; invalid timestamps return a placeholder. Use a reactive culture from LocalizationService when the label must follow language changes.

`formatCalendarDate` expects a valid date-only DTO value. It uses UTC only as a stable formatting carrier, preserving the calendar day. It is not a strict calendar-input validator; validate dates before calling it. Parsing a date-only string as UTC and then formatting in an arbitrary local zone can otherwise display the previous day.

Keep the original DTO for editing/saving. Caching a formatted string without culture and zone dependencies makes it stale after a display preference changes.

## Framework timezone header

With `clock.kind === 'Utc'`, the timezone interceptor adds __timezone using effective Abp.Timing.TimeZone or the browser’s Intl-resolved zone. It preserves an explicit header, and skipAddingHeader skips this addition.

The header supplies request context; DTO conversion remains application-owned. Refresh configuration after changing the effective timezone setting. See [settings](/core/settings-features).
