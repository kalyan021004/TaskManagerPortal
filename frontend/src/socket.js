// src/socket.js
import { io } from "socket.io-client";

export const socket = io("http://localhost:5000"); // or 8000 if that’s your backend port
