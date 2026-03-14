FROM golang:1.22-alpine AS build

WORKDIR /app

COPY go.mod ./
COPY go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o server .

FROM gcr.io/distroless/base-debian12 AS runtime

WORKDIR /app

COPY --from=build /app/server .

ENV PORT=8080

EXPOSE 8080

CMD ["./server"]

