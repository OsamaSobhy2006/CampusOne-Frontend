import * as signalR from "@microsoft/signalr";

const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

const HUB_URL = `${API_BASE_URL}/hubs/chat`;

let connection = null;
let startPromise = null;

// Keep track of joined conversations
const joinedConversations = new Set();

// Create SignalR connection
const createConnection = () => {
    return new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {accessTokenFactory: () => localStorage.getItem("accessToken")})
        .withAutomaticReconnect()
        .configureLogging(signalR.LogLevel.Information)
        .build();
};

// Start connection
export const startConnection = async () => {
    if (!API_BASE_URL) 
        throw new Error("VITE_API_BASE_URL is not configured");
    

    if (!connection) {
        connection = createConnection();

        connection.onreconnected(async () => {
            console.log("SignalR reconnected");

            // Rejoin previously joined conversations
            for (const conversationId of joinedConversations) {
                try {
                    await connection.invoke("JoinConversation", conversationId);
                } catch (error) {
                    console.error(`Failed to rejoin conversation ${conversationId}:`, error);
                }
            }
        });

        connection.onclose((error) => {
            console.log("SignalR connection closed", error);
            startPromise = null;
        });
    }

    if (connection.state === signalR.HubConnectionState.Connected) 
        return connection;
    

    if (startPromise) 
        return startPromise;
    

    if (connection.state !== signalR.HubConnectionState.Disconnected) 
        throw new Error(`Cannot start SignalR while connection is ${connection.state}`);
    

    startPromise = connection
        .start()
        .then(() => {
            console.log("SignalR connected successfully");
            return connection;
        })
        .catch((error) => {
            console.error("SignalR connection failed:", error);
            throw error;
        })
        .finally(() => {
            startPromise = null;
        });

    return startPromise;
};

// Stop connection
export const stopConnection = async () => {
    if (!connection) return;

    joinedConversations.clear();

    if (connection.state !== signalR.HubConnectionState.Disconnected) 
        await connection.stop();
    
    connection = null;
    startPromise = null;
};

// Join a conversation
export const joinConversation = async (conversationId) => {
    if (!connection || connection.state !== signalR.HubConnectionState.Connected) 
        throw new Error("SignalR is not connected");

    await connection.invoke("JoinConversation", conversationId);

    joinedConversations.add(conversationId);

    console.log(`Joined conversation: ${conversationId}`);
};

// Leave a conversation
export const leaveConversation = async (conversationId) => {
    if (!connection ||
        connection.state !== signalR.HubConnectionState.Connected) {
        joinedConversations.delete(conversationId);
        return;
    }

    await connection.invoke("LeaveConversation", conversationId);

    joinedConversations.delete(conversationId);

    console.log(`Left conversation: ${conversationId}`);
};

// Send a message
export const sendMessage = async (conversationId, content) => {
    if (!connection || connection.state !== signalR.HubConnectionState.Connected) 
        throw new Error("SignalR is not connected");
    

    await connection.invoke(
        "SendMessage",
        conversationId,
        content
    );
};

// Listen for incoming messages
export const onReceiveMessage = (callback) => {
    if (!connection) 
        throw new Error("SignalR connection has not been initialized");
    

    // Prevent registering the same callback more than once
    connection.off("ReceiveMessage", callback);
    connection.on("ReceiveMessage", callback);
};

// Remove incoming message listener
export const offReceiveMessage = (callback) => {
    if (!connection) return;

    connection.off("ReceiveMessage", callback);
};

// Get current connection state
export const getConnectionState = () => {
    return connection?.state ?? signalR.HubConnectionState.Disconnected;
};
