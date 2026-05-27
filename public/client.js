const socket = io();

let room = "";
let symbol = "";

function join() {
  const name = document.getElementById("name").value;
  room = document.getElementById("room").value;

  socket.emit("joinRoom", { name, room });

  document.getElementById("login").classList.add("hidden");
  document.getElementById("game").classList.remove("hidden");

  document.getElementById("roomInfo").innerText = "Phòng: " + room;
}

socket.on("gameStart", (data) => {
  symbol = data.symbol;
  drawBoard(data.board);
  document.getElementById("status").innerText = "Bạn là: " + symbol;
});

socket.on("updateBoard", (data) => {
  drawBoard(data.board);
});

socket.on("gameOver", (data) => {
  document.getElementById("status").innerText =
    "🏆 Người thắng: " + data.winner;
});

function drawBoard(board) {
  const boardDiv = document.getElementById("board");
  boardDiv.innerHTML = "";

  board.forEach((cell, index) => {
    const div = document.createElement("div");
    div.className = "cell";
    div.innerText = cell || "";

    div.onclick = () => {
      socket.emit("makeMove", { room, index, symbol });
    };

    boardDiv.appendChild(div);
  });
}