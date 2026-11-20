import * as signalR from "@microsoft/signalr";

const HUB_URL = `${import.meta.env.VITE_API_BASE_URL}/hubs/study-room`;

function getToken() {
  return (localStorage.getItem("accessToken") || "").replace(/^Bearer\s+/i, "");
}

export function createStudyRoomConnection() {
  return new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, {
      accessTokenFactory: () => getToken(),
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();
}

export async function joinStudyRoom(connection, roomCode) {
  await connection.invoke("JoinRoom", roomCode);
}

export async function leaveStudyRoom(connection, roomCode) {
  await connection.invoke("LeaveRoom", roomCode);
}

export async function sendWebRtcOffer(connection, targetConnectionId, offer) {
  await connection.invoke("SendOffer", targetConnectionId, offer);
}

export async function sendWebRtcAnswer(connection, targetConnectionId, answer) {
  await connection.invoke("SendAnswer", targetConnectionId, answer);
}

export async function sendWebRtcIceCandidate(connection, targetConnectionId, candidate) {
  await connection.invoke("SendIceCandidate", targetConnectionId, candidate);
}