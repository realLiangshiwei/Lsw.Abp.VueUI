# 1. Create and run the solution

In this chapter you will run `Acme.BookStore`, sign in, and replace its generated Books screen with an empty page. Later chapters will build that page from scratch.

## Create the solution {#create-project}

Install the Vue UI CLI; skip this command if it is already installed:

```bash
npm install -g @lsw-abpvue/cli
```

Backend creation also needs a .NET SDK and the official `abp` CLI; Vue uses Node and pnpm. Create the course solution in a fresh working directory:

```bash
abpv new Acme.BookStore -uost -d mongodb --sample-crud
```

`-uost` selects the ABP open-source template. `-d mongodb` selects MongoDB. `--sample-crud` asks the official ABP CLI to add its teaching backend and adds a starter Vue Books screen. We use that backend as our course API; the starter frontend will be replaced below. For tool versions and installation help, see [environment requirements](/guide/prerequisites).

The solution has two working directories:

```text
Acme.BookStore/
├── aspnet-core/   # ABP backend and database migrator
└── vue/           # Vue application with Basic Theme
```

The new backend is not running yet. A message saying the application proxy was not generated is expected; we will generate it in the next chapter.

## Initialize MongoDB and the backend

This course uses a local MongoDB service on port 27017. If you do not already have one, start a container:

```bash
docker run -d --name bookstore-db -p 27017:27017 mongo:8
```

From the directory where you created the solution, install backend web assets and seed the database:

```bash
cd Acme.BookStore/aspnet-core
abp install-libs
cd src/Acme.BookStore.DbMigrator
dotnet run
```

Wait for the migrator to finish. It creates the initial books, development administrator and OAuth client configuration. Run it inside its own project directory so the appsettings are loaded.

Start the API host in the same terminal:

```bash
cd ../Acme.BookStore.HttpApi.Host
dotnet run
```

Keep this process running. Open the host's printed HTTPS address with `/swagger` appended. The `Book` endpoints should appear. Keep the generated HTTPS port; the frontend configuration already points at it.

## Start Vue and sign in

Open a second terminal in `Acme.BookStore/vue`:

```bash
pnpm install
pnpm dev
```

Open the address printed by Vite, normally `http://localhost:4200`. Choose **Login** and sign in on the ABP authentication page with `admin` / `1q2w3E*`. The browser returns to Vue after login. The generated application uses authorization code with PKCE; the login page belongs to the backend.

Open **Books** from the sidebar. Seeing the sample books establishes that the backend, login and application configuration are connected. We are now ready to replace this complete starter screen.

## Begin with an empty page

Replace **all** of `vue/src/pages/BooksPage.vue` with:

<<< ../../examples/book-store/pages/BooksPageStart.vue

Keep the `/books` route in `src/routes.ts`; it already loads this file. Refresh `/books`. You should see the page heading and an empty card, with no generated table or modal left.

<DocsImage src="/images/tutorials/book-store/setup.png" alt="The starting Books page" :width="1440" :height="1000" />

Leave both terminals running for the next chapters. On another day, restart your MongoDB service, API host and `pnpm dev`; the database does not need reseeding for every run. If the first login fails, the [startup troubleshooting guide](/guide/troubleshooting) explains how to identify the failing request.

[← Course overview](../) · [Next: understand the API client →](./api)
