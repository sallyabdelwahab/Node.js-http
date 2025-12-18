// //part1
// import fs from 'fs'

// //  Q1
// const readableStream= fs.createReadStream('big.txt');

// readableStream.on("data", (chunk) => {
//   console.log(chunk);
// });

// readableStream.on("end", () => {
//   console.log("Finished reading file.");
// });
// readableStream.on("close" , ()=>{
//   console.log("File is Closed")
// })

// //Q2

// const readableStream1=fs.createReadStream('big.txt');
// const writableStream=fs.createWriteStream('dest.txt');

// readableStream1.pipe(writableStream);
// writableStream.on("finish", () => {
//   console.log("Piping completed.");
// });

// //Q3

// import zlib from "zlib";

// const readableStream2 = fs.createReadStream("big.txt");
// const writableStream2 = fs.createWriteStream("big.txt.gz");

// const gzip = zlib.createGzip();

// readableStream2.pipe(gzip).pipe(writableStream2);

// console.log("File compressed!");

//part2

const http = require("http");
const fs = require("fs");

const PORT = 3000;

const server = http.createServer((req, res) => {
  const { method, url } = req;

  if (method === "POST" && url === "/user") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const newUser = JSON.parse(body);

      const data = JSON.parse(fs.readFileSync("users.json"));
      const users = data.users;

      if (users.some((user) => user.email === newUser.email)) {
        res.writeHead(400);
        return res.end("Email already exists");
      }

      users.push(newUser);
      fs.writeFileSync("users.json", JSON.stringify({ users }));
      res.end("User added");
    });
  } else if (method === "PATCH" && url === "/user") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const updates = JSON.parse(body);

      const data = JSON.parse(fs.readFileSync("users.json"));
      let users = data.users;

      const user = users.find((user) => user.id === updates.id);
      if (!user) {
        res.writeHead(404);
        return res.end("User not found");
      }

      if (updates.age !== undefined) {
        user.age = updates.age;
      }

      fs.writeFileSync("users.json", JSON.stringify({ users }));

      console.log("Updated user:", user);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User age updated", user }));
    });

  } else if (method === "DELETE" && url === "/user") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const userToDelete = JSON.parse(body);

      const data = JSON.parse(fs.readFileSync("users.json"));
      let users = data.users;

      const remainingUsers = users.filter(
        (user) => user.id !== userToDelete.id
      );

      fs.writeFileSync("users.json", JSON.stringify({ users: remainingUsers }));

      console.log(" user deleted:", userToDelete);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User  deleted" }));
    });

  } else if (method === "GET" && url === "/user") {
    const data = JSON.parse(fs.readFileSync("users.json"));
    const users = data.users;
   

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "All users", users }));

    console.log("All users:", users);


  }else if  (method === "GET" && url.startsWith("/user?id=")) {
  const id = Number(url.split("=")[1]);

  const data = JSON.parse(fs.readFileSync("users.json"));
  const users = data.users;

  const user = users.find(user => user.id === id);

  if (!user) {
    res.writeHead(404);
    return res.end("User not found");
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ message: "User", user }));

  console.log("user:", user);
}



});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
