---
prev:
  text: Get started
  link: /guide/what-is-this#start
---

# Build a BookStore application

Build a Vue page where an administrator can add a book, change its price and remove it from the catalogue. A reader can browse the same books without seeing any editing controls. The tutorial uses the English interface. The last chapter also shows how to add a second language.

<DocsImage src="/images/tutorials/book-store/localization-en.png" alt="The finished BookStore catalogue in English, with prices, row actions and a book count" :width="1440" :height="1000" />

## Before you start

You’ll need basic TypeScript and Vue 3 Composition API skills. Check the [environment requirements](/guide/prerequisites) for the tools used in the first chapter.

The CLI creates `Acme.BookStore` with ABP’s open-source layered application template, MongoDB and Basic Theme. The [ABP BookStore sample](https://abp.io/docs/latest/tutorials/book-store) provides the application services, permissions and seed data. You’ll use the generated page to check your setup, then build your own page from scratch.

## What you will build

Work through the chapters in order in the same solution. Paths beginning with `aspnet-core/` and `vue/` are relative to `Acme.BookStore/`.

1. [Create and run the project](./book-store/setup). Sign in, check the sample data and start with an empty Books page.
2. [Generate API proxies](./book-store/api). Call the running backend from Vue and display the first book’s name.
3. [Display the book list](./book-store/book-list). Add a table and see how paging and sorting change the request.
4. [Create and edit books](./book-store/book-editor). Use one form for both operations and verify that a price change survives a refresh.
5. [Delete books and apply permissions](./book-store/permissions). Confirm a deletion and compare the page for an administrator and a reader.
6. [Localize the application](./book-store/localization). Add English labels, format dates and prices by locale, and build the finished app.

## How to use the examples

Expand the complete source to copy a file. Short excerpts highlight the lines to look for in that file.

For more detail as you go, see [API proxies](/guide/backend), [lists and paging](/utilities/lists), [forms](/utilities/forms), [permissions](/concepts/permissions) and [localization](/concepts/localization).
