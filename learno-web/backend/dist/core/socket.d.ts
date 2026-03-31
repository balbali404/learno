import { Server as HttpServer } from "http";
import { Server } from "socket.io";
export declare let io: Server;
export declare const initSocket: (httpServer: HttpServer) => Server<import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, any>;
