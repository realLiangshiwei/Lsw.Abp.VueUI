<script setup>
import Example from '../examples/PageAlertsExample.vue';
</script>

# Page alerts

Keep a notice or recovery message near the active content until its condition is resolved or dismissed.

## Show, replace and remove

<ClientOnly><DocsDemo :example="Example" note="This example uses isolated local alert state." /></ClientOnly>

<<< ../examples/PageAlertsExample.vue

usePageAlert returns the service. Show returns an id; showing the same id replaces the message. Remove it after recovery or when its owner leaves. Severity defaults neutral and dismissible defaults true.

## Renderer and placement

Basic Theme’s AbpPageAlerts renders service state, and its application layout already includes it. A custom theme supplies the matching renderer. The isolated example scopes its service and renderer together.

Title/message accept localization parameters and interpolation arrays. Keep Retry beside the affected query and remove the notice after a successful read. Root alerts can outlive a route, so remove page-owned ids during cleanup. Use a [toast](./notifications) for brief completion feedback.
