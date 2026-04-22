services:
  app:
    type: app
    build:
      type: dockerfile
    env:
      DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/oilanalysis
    domains:
      - host: "$(PRIMARY_DOMAIN)"
        port: 3000
    dependsOn:
      - db

  db:
    type: postgres
    image: postgres:16-alpine
    env:
      POSTGRES_DB: oilanalysis
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: "$(POSTGRES_PASSWORD)"
    volumes:
      - pgdata:/var/lib/postgresql/data
