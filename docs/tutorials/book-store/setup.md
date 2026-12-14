# 1. Create and run the project

Start the [BookStore tutorial](../) by running the sample application and signing in. Once you see books in the browser, you know the database, API and login flow work together. You can then replace the sample page and keep the working backend.

## Create the project {#create-project}

Make sure the .NET SDK, the official `abp` CLI, Node.js and pnpm are available. The [environment requirements](/guide/prerequisites) also cover trusting the local HTTPS certificate.

Install the Vue UI CLI if you haven’t already.

```bash
npm install -g @lsw-abpvue/cli
```

In the directory where you keep your projects, create a new solution.

```bash
abpv new Acme.BookStore -uost -d mongodb --sample-crud
```

- `-uost` selects the open-source ABP template.
- `-d mongodb` selects MongoDB.
- `--sample-crud` adds the Books and Authors sample to the backend and a working Books page to Vue.

Open `Acme.BookStore` in your editor. The `aspnet-core` directory contains the backend and database migrator. The `vue` directory contains the frontend.

::: tip
The CLI may report that it couldn’t generate the application proxy. That’s expected while the new API host is offline. The starter page can load books without this proxy.
:::

## Initialize the database

Use a local MongoDB instance on port `27017`. If you don’t have one, you can start a container bound to the local machine.

```bash
docker run -d --name bookstore-db -p 127.0.0.1:27017:27017 mongo:8
```

Check that the migrator’s connection string points to your tutorial database. In the terminal where you created the solution, install the backend web assets and run the migrator.

```bash
cd Acme.BookStore/aspnet-core
abp install-libs
cd src/Acme.BookStore.DbMigrator
dotnet run
```

Run the migrator from its project directory so it can find its settings. Wait for it to finish creating the sample data, development administrator and OAuth client.

## Start the API host

In the same terminal, run the host and leave it running.

```bash
cd ../Acme.BookStore.HttpApi.Host
dotnet run
```

Open the HTTPS address printed by the host and append `/swagger`. Expand **Book** and look for `GET /api/app/book`. Keep the generated port because the Vue app already uses it.

## Start Vue and sign in

Open a second terminal in `Acme.BookStore/vue`.

```bash
pnpm install
pnpm dev
```

1. Open the address printed by Vite, normally `http://localhost:4200`.
2. Choose **Login**. Use the local development account `admin` with password `1q2w3E*` on the ABP sign-in page.
3. Back in Vue, select **English** in the language menu and open **Books** in the sidebar. Check that the table shows the sample books.

If sign-in fails or the table doesn’t load, use the [startup troubleshooting guide](/guide/troubleshooting) before replacing the page.

## Begin with an empty page

Replace the entire contents of `vue/src/pages/BooksPage.vue` with the following component. Keep the `/books` route in `vue/src/routes.ts`.

<<< ../../examples/book-store/pages/BooksPageStart.vue

Refresh `/books`. You should see the Books heading and a placeholder in the card. The table is gone, but the books are still in MongoDB.

<DocsImage src="/images/tutorials/book-store/setup.png" alt="The Books heading and a placeholder where the table will go" :width="1440" :height="1000" />

Keep the API host and Vite running while you [generate API proxies](./api). When you come back to the project later, restart MongoDB, the host and Vite. You can reuse the seeded database.
