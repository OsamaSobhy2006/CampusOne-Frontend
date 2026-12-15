import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MonitorOff,
  Maximize2,
  Minimize2,
  PhoneOff,
  Users,
} from 'lucide-react';
import {
  createStudyRoomConnection,
  joinStudyRoom,
  leaveStudyRoom,
  sendWebRtcOffer,
  sendWebRtcAnswer,
  sendWebRtcIceCandidate,
} from '../services/studyRoomSignalR';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function getAuthToken() {
  return (localStorage.getItem('accessToken') || '').replace(/^Bearer\s+/i, '');
}

function getCurrentUserName() {
  const directName =
    localStorage.getItem('userName') ||
    localStorage.getItem('fullName') ||
    localStorage.getItem('name');
  if (directName && directName.trim()) return directName.trim();

  try {
    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      const fromUser = parsed?.fullName || parsed?.userName || parsed?.name;
      if (fromUser && String(fromUser).trim()) return String(fromUser).trim();
    }
  } catch {
    // ignore parse error
  }

  try {
    const token = getAuthToken();
    const payloadPart = token.split('.')[1];
    if (payloadPart) {
      const decoded = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/')));
      const claimName =
        decoded?.name ||
        decoded?.unique_name ||
        decoded?.given_name ||
        decoded?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
      if (claimName && String(claimName).trim()) return String(claimName).trim();
    }
  } catch {
    // ignore decode error
  }

  return 'Student';
}

function extractPeerName(payload) {
  return (
    payload?.userName ||
    payload?.UserName ||
    payload?.senderName ||
    payload?.SenderName ||
    payload?.fullName ||
    payload?.FullName ||
    payload?.name ||
    payload?.Name ||
    'Student'
  );
}

function RemotePeerTile({ peerName, stream, isFullWidth }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !stream) return;

    videoEl.srcObject = stream;
    const playPromise = videoEl.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // autoplay may wait for interaction if unmuted
      });
    }
  }, [stream]);

  return (
    <div
      style={{
        position: 'relative',
        backgroundColor: '#1e293b',
        borderRadius: '14px',
        overflow: 'hidden',
        aspectRatio: isFullWidth ? 'auto' : '16 / 9',
        height: isFullWidth ? '62vh' : 'auto',
        minHeight: isFullWidth ? '420px' : '220px',
        gridColumn: isFullWidth ? '1 / -1' : 'auto',
        border: '1px solid #334155',
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#020617' }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          color: '#f8fafc',
          padding: '4px 10px',
          borderRadius: '8px',
          fontSize: '0.75rem',
        }}
      >
        {peerName}
      </span>
    </div>
  );
}

const StudyRoomModal = ({ roomInfo, onClose }) => {
  const localVideoRef = useRef(null);
  const connectionRef = useRef(null);
  const peersRef = useRef(new Map());
  const peerNamesRef = useRef(new Map());
  const pendingCandidatesRef = useRef(new Map());
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  const [remoteStreams, setRemoteStreams] = useState([]);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isCamOn, setIsCamOn] = useState(false);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [isFullWidth, setIsFullWidth] = useState(false);
  const [statusText, setStatusText] = useState('Connecting to room...');
  const [mediaNotice, setMediaNotice] = useState('');

  const currentUserName = getCurrentUserName();

  const upsertRemoteStream = useCallback((peerId, stream, explicitName) => {
    const resolvedName =
      explicitName || peerNamesRef.current.get(peerId) || 'Student';
    if (explicitName) {
      peerNamesRef.current.set(peerId, explicitName);
    }

    setRemoteStreams((prev) => {
      const exists = prev.some((item) => item.id === peerId);
      if (exists) {
        return prev.map((item) =>
          item.id === peerId
            ? { id: peerId, name: explicitName || item.name || resolvedName, stream }
            : item
        );
      }
      return [...prev, { id: peerId, name: resolvedName, stream }];
    });
  }, []);

  const removeRemotePeer = useCallback((peerId) => {
    const pc = peersRef.current.get(peerId);
    if (pc) {
      pc.close();
      peersRef.current.delete(peerId);
    }
    peerNamesRef.current.delete(peerId);
    pendingCandidatesRef.current.delete(peerId);
    setRemoteStreams((prev) => prev.filter((item) => item.id !== peerId));
  }, []);

  const flushPendingCandidates = useCallback(async (peerId, pc) => {
    const queue = pendingCandidatesRef.current.get(peerId);
    if (!queue || queue.length === 0) return;

    for (const candidate of queue) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error('Failed to add buffered ICE candidate:', err);
      }
    }
    pendingCandidatesRef.current.delete(peerId);
  }, []);

  const createPeerConnection = useCallback(
    (targetConnectionId, connection, peerName) => {
      if (peerName) {
        peerNamesRef.current.set(targetConnectionId, peerName);
        setRemoteStreams((prev) =>
          prev.map((item) =>
            item.id === targetConnectionId ? { ...item, name: peerName } : item
          )
        );
      }

      if (peersRef.current.has(targetConnectionId)) {
        return peersRef.current.get(targetConnectionId);
      }

      const pc = new RTCPeerConnection(ICE_SERVERS);

      const activeStream = screenStreamRef.current || localStreamRef.current;
      if (activeStream) {
        activeStream.getTracks().forEach((track) => {
          pc.addTrack(track, activeStream);
        });
      }

      if (!pc.getTransceivers().some((t) => t.receiver?.track?.kind === 'video')) {
        pc.addTransceiver('video', { direction: 'sendrecv' });
      }
      if (!pc.getTransceivers().some((t) => t.receiver?.track?.kind === 'audio')) {
        pc.addTransceiver('audio', { direction: 'sendrecv' });
      }

      const inboundStream = new MediaStream();
      pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          upsertRemoteStream(
            targetConnectionId,
            event.streams[0],
            peerNamesRef.current.get(targetConnectionId)
          );
        } else if (event.track) {
          inboundStream.addTrack(event.track);
          upsertRemoteStream(
            targetConnectionId,
            inboundStream,
            peerNamesRef.current.get(targetConnectionId)
          );
        }
      };

      pc.onicecandidate = async (event) => {
        if (event.candidate && connection?.state === 'Connected') {
          try {
            await sendWebRtcIceCandidate(connection, targetConnectionId, event.candidate);
          } catch (err) {
            console.error('Failed to send ICE candidate:', err);
          }
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          removeRemotePeer(targetConnectionId);
        }
      };

      peersRef.current.set(targetConnectionId, pc);
      return pc;
    },
    [removeRemotePeer, upsertRemoteStream]
  );

  const syncLocalPreview = useCallback(() => {
    if (!localVideoRef.current) return;
    if (localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
      localVideoRef.current.play?.().catch(() => {});
    }
  }, []);

  const renegotiateWithPeers = useCallback(async () => {
    const connection = connectionRef.current;
    if (!connection || connection.state !== 'Connected') return;

    for (const [peerId, pc] of peersRef.current.entries()) {
      try {
        if (pc.signalingState !== 'stable') continue;
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await sendWebRtcOffer(connection, peerId, offer);
      } catch (err) {
        console.error(`Failed to renegotiate with peer ${peerId}:`, err);
      }
    }
  }, []);

  const replaceOutgoingVideoTrack = useCallback(
    async (newVideoTrack) => {
      const streamToUse =
        screenStreamRef.current ||
        localStreamRef.current ||
        (newVideoTrack ? new MediaStream([newVideoTrack]) : null);

      for (const pc of peersRef.current.values()) {
        const videoTransceiver = pc
          .getTransceivers()
          .find((t) => t.receiver?.track?.kind === 'video');
        const sender =
          videoTransceiver?.sender ||
          pc.getSenders().find((s) => s.track?.kind === 'video');

        if (sender) {
          await sender.replaceTrack(newVideoTrack || null);
        } else if (newVideoTrack && streamToUse) {
          pc.addTrack(newVideoTrack, streamToUse);
        }
      }

      syncLocalPreview();
      await renegotiateWithPeers();
    },
    [renegotiateWithPeers, syncLocalPreview]
  );

  const toggleMic = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (!audioTrack) return;
    audioTrack.enabled = !audioTrack.enabled;
    setIsMicOn(audioTrack.enabled);
  };

  const toggleCamera = async () => {
    if (isSharingScreen) return;
    setMediaNotice('');

    let videoTrack = localStreamRef.current?.getVideoTracks()[0];

    if (!videoTrack) {
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        videoTrack = camStream.getVideoTracks()[0];
        if (!videoTrack) return;

        videoTrack.enabled = true;

        if (!localStreamRef.current) {
          localStreamRef.current = new MediaStream([videoTrack]);
        } else {
          localStreamRef.current.getVideoTracks().forEach((t) => t.stop());
          localStreamRef.current.addTrack(videoTrack);
        }

        setIsCamOn(true);
        await replaceOutgoingVideoTrack(videoTrack);
      } catch (err) {
        console.error('Camera start failed:', err);
        const busyOrDenied =
          err?.name === 'NotReadableError' || err?.name === 'TrackStartError'
            ? 'Camera is busy or used by another app/tab.'
            : err?.name === 'NotAllowedError'
              ? 'Camera permission was denied.'
              : 'Unable to access camera.';
        setMediaNotice(busyOrDenied);
      }
      return;
    }

    videoTrack.enabled = !videoTrack.enabled;
    setIsCamOn(videoTrack.enabled);
    syncLocalPreview();
  };

  const stopScreenShare = useCallback(async () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }
    setIsSharingScreen(false);
    setIsFullWidth(false);
    const camTrack = localStreamRef.current?.getVideoTracks()[0] || null;
    if (camTrack) {
      camTrack.enabled = isCamOn;
    }
    await replaceOutgoingVideoTrack(camTrack);
  }, [isCamOn, replaceOutgoingVideoTrack]);

  const toggleScreenShare = async () => {
    if (isSharingScreen) {
      await stopScreenShare();
      return;
    }

    try {
      setMediaNotice('');
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      screenStreamRef.current = displayStream;
      setIsSharingScreen(true);

      await replaceOutgoingVideoTrack(screenTrack);

      screenTrack.onended = () => {
        stopScreenShare();
      };
    } catch (err) {
      console.error('Screen share cancelled or failed:', err);
    }
  };

  const handleLeave = useCallback(async () => {
    try {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;

      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;

      for (const pc of peersRef.current.values()) {
        pc.close();
      }
      peersRef.current.clear();
      peerNamesRef.current.clear();
      pendingCandidatesRef.current.clear();

      if (connectionRef.current) {
        if (connectionRef.current.state === 'Connected' && roomInfo?.roomCode) {
          await leaveStudyRoom(connectionRef.current, roomInfo.roomCode);
        }
        await connectionRef.current.stop();
      }
    } catch (err) {
      console.error('Error leaving room:', err);
    } finally {
      onClose?.();
    }
  }, [onClose, roomInfo?.roomCode]);

  useEffect(() => {
    let cancelled = false;

    async function initRoom() {
      if (!roomInfo?.roomCode) return;

      let mediaError = '';
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: true,
        });
        audioStream.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });

        if (cancelled) {
          audioStream.getTracks().forEach((t) => t.stop());
          return;
        }

        localStreamRef.current = audioStream;
      } catch (audioErr) {
        console.warn('Audio device error:', audioErr);
        mediaError = 'Mic unavailable or permission denied';
      }

      if (cancelled) return;

      try {
        const connection = createStudyRoomConnection(getAuthToken);
        connectionRef.current = connection;

        connection.on('ExistingPeers', async (peers) => {
          for (const peer of peers || []) {
            const targetId = peer.connectionId || peer.ConnectionId;
            if (!targetId) continue;
            const peerName = extractPeerName(peer);

            const pc = createPeerConnection(targetId, connection, peerName);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            await sendWebRtcOffer(connection, targetId, offer);
          }
        });

        connection.on('UserJoined', (payload) => {
          const targetId = payload?.connectionId || payload?.ConnectionId;
          const peerName = extractPeerName(payload);
          if (targetId) {
            createPeerConnection(targetId, connection, peerName);
          }
        });

        connection.on('ReceiveOffer', async (payload) => {
          const senderId = payload?.senderConnectionId || payload?.SenderConnectionId;
          const remoteOffer = payload?.offer || payload?.Offer;
          const senderName = extractPeerName(payload);
          if (!senderId || !remoteOffer) return;

          const pc = createPeerConnection(senderId, connection, senderName);
          await pc.setRemoteDescription(new RTCSessionDescription(remoteOffer));
          await flushPendingCandidates(senderId, pc);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          await sendWebRtcAnswer(connection, senderId, answer);
        });

        connection.on('ReceiveAnswer', async (payload) => {
          const senderId = payload?.senderConnectionId || payload?.SenderConnectionId;
          const remoteAnswer = payload?.answer || payload?.Answer;
          if (!senderId || !remoteAnswer) return;

          const pc = peersRef.current.get(senderId);
          if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(remoteAnswer));
            await flushPendingCandidates(senderId, pc);
          }
        });

        connection.on('ReceiveIceCandidate', async (payload) => {
          const senderId = payload?.senderConnectionId || payload?.SenderConnectionId;
          const ice = payload?.candidate || payload?.Candidate;
          if (!senderId || !ice) return;

          const pc = peersRef.current.get(senderId);
          if (pc && pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(ice));
          } else {
            const list = pendingCandidatesRef.current.get(senderId) || [];
            list.push(ice);
            pendingCandidatesRef.current.set(senderId, list);
          }
        });

        connection.on('UserLeft', (payload) => {
          const peerId = payload?.connectionId || payload?.ConnectionId;
          if (peerId) {
            removeRemotePeer(peerId);
          }
        });

        await connection.start();
        await joinStudyRoom(connection, roomInfo.roomCode);

        if (!cancelled) {
          setStatusText(
            mediaError
              ? `Connected • Room: ${roomInfo.roomCode} (${mediaError})`
              : `Connected • Room: ${roomInfo.roomCode}`
          );
        }
      } catch (err) {
        console.error('Room init error:', err);
        if (!cancelled) {
          setStatusText(err?.message || 'SignalR room connection error.');
        }
      }
    }

    initRoom();

    return () => {
      cancelled = true;
    };
  }, [createPeerConnection, flushPendingCandidates, removeRemotePeer, roomInfo?.roomCode]);

  if (!roomInfo) return null;

  const showCameraPreview = isCamOn && !isSharingScreen;
  const showFullWidthButton = isSharingScreen || remoteStreams.length > 0;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#0f172a',
        color: '#f8fafc',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '12px',
          borderBottom: '1px solid #1e293b',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
            {roomInfo.groupTitle || 'Live Study Room'}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>
            {statusText}
            {mediaNotice ? ` • ${mediaNotice}` : ''}
            {remoteStreams.length === 0 ? ' • Waiting for classmates to join...' : ''}
          </p>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#1e293b',
            padding: '6px 12px',
            borderRadius: '999px',
            fontSize: '0.8rem',
          }}
        >
          <Users size={15} />
          <span>{remoteStreams.length + 1}</span>
        </div>
      </div>

      {/* Video Grid */}
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: isFullWidth
            ? '1fr'
            : 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px',
          alignContent: 'start',
          padding: '20px 0',
          overflowY: 'auto',
        }}
      >
        {/* Local Video Tile */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#1e293b',
            borderRadius: '14px',
            overflow: 'hidden',
            aspectRatio: '16 / 9',
            minHeight: '220px',
            border: '2px solid #4f46e5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: showCameraPreview ? 'block' : 'none',
            }}
          />

          {isSharingScreen ? (
            <div style={{ textAlign: 'center', color: '#38bdf8', padding: '12px' }}>
              <MonitorUp size={28} style={{ marginBottom: '6px' }} />
              <div style={{ fontSize: '0.85rem' }}>You are sharing your screen</div>
            </div>
          ) : (
            !showCameraPreview && (
              <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                <VideoOff size={28} style={{ marginBottom: '6px' }} />
                <div style={{ fontSize: '0.82rem' }}>Camera is off</div>
              </div>
            )
          )}

          <span
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '10px',
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              color: '#f8fafc',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.75rem',
            }}
          >
            {currentUserName} (You) {isSharingScreen ? '(Sharing Screen)' : !isMicOn ? '(Muted)' : ''}
          </span>
        </div>

        {/* Remote Peers */}
        {remoteStreams.map((peer) => (
          <RemotePeerTile
            key={peer.id}
            peerName={peer.name}
            stream={peer.stream}
            isFullWidth={isFullWidth}
          />
        ))}
      </div>

      {/* Controls Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '14px',
          paddingTop: '12px',
          borderTop: '1px solid #1e293b',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={toggleMic}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: isMicOn ? '#334155' : '#dc2626',
            color: '#fff',
          }}
        >
          {isMicOn ? <Mic size={18} /> : <MicOff size={18} />}
          <span>{isMicOn ? 'Mic On' : 'Mic Off'}</span>
        </button>

        <button
          type="button"
          onClick={toggleCamera}
          disabled={isSharingScreen}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: 'none',
            cursor: isSharingScreen ? 'not-allowed' : 'pointer',
            backgroundColor: isCamOn ? '#334155' : '#dc2626',
            color: '#fff',
            opacity: isSharingScreen ? 0.6 : 1,
          }}
        >
          {isCamOn ? <Video size={18} /> : <VideoOff size={18} />}
          <span>{isCamOn ? 'Camera On' : 'Camera Off'}</span>
        </button>

        <button
          type="button"
          onClick={toggleScreenShare}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: isSharingScreen ? '#16a34a' : '#4f46e5',
            color: '#fff',
          }}
        >
          {isSharingScreen ? <MonitorOff size={18} /> : <MonitorUp size={18} />}
          <span>{isSharingScreen ? 'Stop Share' : 'Share Screen'}</span>
        </button>

        {showFullWidthButton && (
          <button
            type="button"
            onClick={() => setIsFullWidth((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: isFullWidth ? '#0284c7' : '#334155',
              color: '#fff',
            }}
          >
            {isFullWidth ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            <span>{isFullWidth ? 'Exit Full Width' : 'Full Width'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleLeave}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: '#ef4444',
            color: '#fff',
          }}
        >
          <PhoneOff size={18} />
          <span>Leave</span>
        </button>
      </div>
    </div>
  );
};

export default StudyRoomModal;