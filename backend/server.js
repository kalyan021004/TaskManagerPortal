import http, { METHODS } from "http"
import { Server } from "socket.io"
import dotenv from "dotenv"
import app from "./app.js"
import { initBoardSocket } from "./src/sockets/boardSocket.js";
dotenv.config();

const PORT=process.env.PORT || 5000;

const server=http.createServer(app);
const io=new Server(server,{
    cors:{
        origin:process.env.CLIENT_URL||"http://localhost:5173",
        methods:["GET","POST","PUT","DELETE"]
    }
});

initBoardSocket(io);
server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`)
});

export default server;
