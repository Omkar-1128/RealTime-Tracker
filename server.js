import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { Server } from "socket.io";
import { createServer } from "node:http";

dotenv.config();

const app = express();

const server = createServer(app); // help to create a server // app is pass so it handles http request and response on the server

const io = new Server(server); // it helps to create a socket instance and it was attached with http server so we are able to handle real time and two way communication on the server

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(import.meta.dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));

let PORT = process.env.PORT || 3000;

io.on("connection", (socket) => {
  console.log("Connected");
  socket.on("send-location", (data) => {
    io.emit("location-received", { id: socket.id, ...data });
  });

  socket.on("disconnect", () => {
    io.emit("user-disconnect", socket.id);
  });
});

app.get("/", (req, res) => {
  res.render("index.ejs");
});

// app => Express application that handles HTTP requests and sends
// responses to the client.
// io => Socket.IO instance that maintains a persistent connection
// between the client and server, allowing both to send data in
// real time without initiating a new HTTP request for every message.
// server => HTTP server that allows both Express and Socket.IO
// to work together on the same port.

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
