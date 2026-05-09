FROM golang:1.25-bookworm AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=1 go build -o /out/sweetcloudd ./cmd/sweetcloudd
RUN CGO_ENABLED=1 go build -o /out/sweetcloudctl ./cmd/sweetcloudctl

FROM debian:bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates docker.io \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=build /out/sweetcloudd /usr/local/bin/sweetcloudd
COPY --from=build /out/sweetcloudctl /usr/local/bin/sweetcloudctl

EXPOSE 8080

CMD ["sweetcloudd"]
