# @lsw-abpvue/cms-kit-pro

CMS Kit Pro administration for ABP 10.7: newsletters, polls, FAQ, page feedback, contact
settings and URL forwarding. Base CMS Kit and public widgets are separate.

Register `provideCmsKitProAdminConfig()` from `/config`, lazily load
`createCmsKitProAdminRoutes()` from the main entry, and import
`@lsw-abpvue/cms-kit-pro/style.css`. Setting Management must also be registered.

The module preserves official component keys, policies, localization and generated DTOs.
Its five contributor maps customize lists and forms. HTTP proxies are available from
`/proxy`; feature state is shared by `/common` and `/config`.

The FAQ answer field loads Tiptap 3.35.2 (MIT) and DOMPurify 3.5.1 (Apache-2.0) on demand.
The editor collects no usage statistics. DOMPurify sanitizes HTML on input and output.
Both Visual and Markdown modes store HTML in the question's `text` field. Use Visual mode
for answers with custom styles or complex tables, since converting through Markdown can
change their formatting.

When upgrading, merge missing `CmsKitProUi:Editor*` labels from the matching culture files
in `templates/localization/cms-kit-pro/` into the backend's default application resource.
Keep existing translations and restart the backend.

No ABP Angular implementation, LeptonX assets or official logos are included.

See the [integration guide](../../docs/modules/cms-kit-pro.md).
