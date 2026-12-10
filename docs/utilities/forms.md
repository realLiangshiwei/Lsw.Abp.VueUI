# Form state and validation

Use useAbpForm to hold editable values and validation, then bind theme controls to those values.

## Submit a complete form

Install [the teaching catalogue backend](/development/example-backend) and grant AbpIdentity.Users. This form creates a catalogue item using the entered name, category fiction and price 0.

<<< ../examples/FormExample.vue

The handler validates before sending, prevents repeated saves and resets after success. useServerValidation maps backend errors into the form.

## Values, touch and reset

| Operation | Use |
| --- | --- |
| control.value | Edit, mark dirty and clear that member’s old server errors |
| form.value | Read the current flat object |
| patch(values) | Load supplied values without changing dirty state |
| reset(values) | Set a baseline and clear dirty/touched/errors |
| markAsTouched | Show blur-time feedback |
| validate | Touch all controls and return validity |

Bind control.value directly. Use reset when opening another record; use patch for a deliberate same-draft update.

## Built-in and conditional rules

Validators includes required, length, numeric bounds/range, email, url, pattern and compare. Optional empty values pass rules other than required. For mandatory checkbox acceptance, require true explicitly.

A custom validator returns null or rule/key/params and can read another field through context.valueOf.

<<< ../examples/custom-validation.ts

Hidden/disabled controls retain their validators. Put conditional requirements in the rule as well as field visibility. Validators run synchronously; remote checks can use separate request state.

## Display validation messages

Call useValidationMessages in setup and convert errors in computed values. Pass the messages you want to show to FormField, commonly after touched or submission. Register useServerValidation(form) before requests.

Server member matching is case-insensitive and uses the last path segment. Render unmatchedServerErrors at form level. Keep the draft after rejection. For dialog use see [modal forms](./modals); field rendering is covered by [FormField](/components/form-field).
