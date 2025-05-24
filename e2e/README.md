# app e2e tests

# For work with e2e tests you needed do next:

```shell
npm install
npx playwright install
```

# This is e2e commands

## If you want view how works test use this command

```bash
    npm run test:ui
```

#### other commands for tests

```bash
    npm run test:report
```

```bash
    npm run test:mobile-app
```

## Additional functions have also been added to make it easier to work with tests

```bash
    npm run lint
```

```bash
    npm run lint-staged
```

```bash
    npm run prepare
```

```bash
    npm run init:db
```

```bash
    npm run generate
```

```bash
    npm run push
```

### If you encounter formatting errors when writing code, this commands will help:

```bash
    npx prettier --ignore-unknown --write .
    npx eslint . --fix
```

---

## System Requirements

Before running the tests, ensure your system has the following dependencies installed:

**Ubuntu/Debian:**

```bash
sudo apt-get update
sudo apt-get install -y build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

These are required for native modules used by some dependencies (for example: `canvas`).

### Node.js Version

This project is tested with **Node.js v20.x.x LTS**.  
Using a newer Node.js version may cause issues when installing some dependencies.  

```bash
nvm install 20
nvm use 20
```

---

## Troubleshooting

If you see errors mentioning missing headers like `gif_lib.h` or issues building native modules (such as `canvas`), make sure to install the system dependencies listed above.

If you’re still having trouble, please check your Node.js version and ensure it matches the one recommended above.

---

## Running with Docker (Optional)

If you have [Docker](https://www.docker.com/) installed, you can build and run the tests in an isolated environment (no need to install system dependencies or manage Node.js versions on your host):

```bash
# Build the Docker image
docker build -t app-e2e-tests .

# Run the tests inside the container
docker run --rm app-e2e-tests
```

This will automatically handle all system dependencies and Node.js versions required for the project.

---