# The ARIADNE portal

### Hosts running Ariadne-Portal

- https://portal.ariadne-infrastructure.eu/
- https://ariadne-portal-staging.d4science.org/

### Server
---

- Docker
- Php
- OpenSearch

``` bash
# install all packages (server dir)
composer install

# run server (root dir)
docker-compose up

```

### Client
---

- Typescript
- Vue
- Tailwindcss

``` bash
# install all packages (client dir)
npm i

# run the dev server (localhost port 8080, client dir)
npm run dev

# run the dev server over wifi (client dir)
npm run dev-external

# release builds (client dir)
npm run build | build-staging | build-dev | build-local
```
