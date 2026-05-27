const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const rooms = {}; 
// rooms = {
//   roomName: {
//     players: [{id, name, symbol}],
//     board: Array(15x15),
//     turn: "X"
//   }
// }

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", ({ name, room }) => {
    if (!rooms[room]) {
      rooms[room] = {
        players: [],
        board: Array(15 * 15).fill(null),
        turn: "X"
      };
    }

    const r = rooms[room];

    if (r.players.length >= 2) {
      socket.emit("roomFull");
      return;
    }

    const symbol = r.players.length === 0 ? "X" : "O";

    r.players.push({ id: socket.id, name, symbol });
    socket.join(room);

    io.to(room).emit("roomUpdate", r.players);

    socket.emit("gameStart", { symbol, board: r.board, turn: r.turn });
  });

  socket.on("makeMove", ({ room, index, symbol }) => {
    const r = rooms[room];
    if (!r) return;

    if (r.board[index]) return;
    if (r.turn !== symbol) return;

    r.board[index] = symbol;
    r.turn = symbol === "X" ? "O" : "X";

    io.to(room).emit("updateBoard", {
      board: r.board,
      turn: r.turn
    });

    const winner = checkWin(r.board, symbol);
    if (winner) {
      io.to(room).emit("gameOver", { winner: symbol });
      r.board = Array(225).fill(null);
    }
  });

  socket.on("disconnect", () => {
    for (const room in rooms) {
      rooms[room].players = rooms[room].players.filter(p => p.id !== socket.id);
    }
  });
});

// kiểm tra thắng đơn giản
function checkWin(board, symbol) {
  const size = 15;

  function get(i, j) {
    return board[i * size + j];
  }

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (get(i, j) !== symbol) continue;

      // ngang
      if (j <= size - 5 &&
        symbol === get(i,j+1) &&
        symbol === get(i,j+2) &&
        symbol === get(i,j+3) &&
        symbol === get(i,j+4)) return true;

      // dọc
      if (i <= size - 5 &&
        symbol === get(i+1,j) &&
        symbol === get(i+2,j) &&
        symbol === get(i+3,j) &&
        symbol === get(i+4,j)) return true;
    }
  }
  return false;
}

server.listen(3000, () => console.log("Server running"));