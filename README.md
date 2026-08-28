# test_backend

A deliberately tiny task API. No dependencies, no database -- just Node's built-in
`http` module and an array in memory.

## Run

```bash
npm start          # or: node server.js
```

Listens on `http://localhost:4000`.

| Variable      | Default | Purpose                        |
| ------------- | ------- | ------------------------------ |
| `PORT`        | `4000`  | Port to bind                   |
| `CORS_ORIGIN` | `*`     | Value for the CORS allow header |

## Endpoints

| Method   | Path              | Description                              |
| -------- | ----------------- | ---------------------------------------- |
| `GET`    | `/api/health`     | Status, task count, uptime               |
| `GET`    | `/api/tasks`      | List all tasks                           |
| `POST`   | `/api/tasks`      | Create a task. Body: `{ "title": "..." }` |
| `PATCH`  | `/api/tasks/:id`  | Update `title` and/or `done`             |
| `DELETE` | `/api/tasks/:id`  | Delete a task                            |

Data resets every restart. That is the intended behavior.

## Try it

```bash
curl localhost:4000/api/tasks
curl -X POST localhost:4000/api/tasks -H 'Content-Type: application/json' -d '{"title":"hello"}'
curl -X PATCH localhost:4000/api/tasks/1 -H 'Content-Type: application/json' -d '{"done":true}'
curl -X DELETE localhost:4000/api/tasks/1
```

The companion UI lives in [test_frontend](https://github.com/chrisjgallo/test_frontend).
