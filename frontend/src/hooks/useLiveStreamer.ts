import { useState, useEffect, useRef, useCallback } from 'react';
import { useChatState } from '../context/ChatProvider';
import { useAuth } from './useAuth';

const stunServers = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

/**
 * Custom hook to manage a WebRTC broadcast for a streamer.
 */
export const useLiveStreamer = () => {
  const { socket } = useChatState();
  const { user } = useAuth();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());

  // Function to start capturing local media (camera/mic)
  const startMediaCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      setLocalStream(stream);
      return stream;
    } catch (error) {
      console.error('Error accessing media devices.', error);
      // TODO: Show a user-friendly error toast
      return null;
    }
  }, []);

  // Function to start the broadcast
  const startStream = useCallback(() => {
    if (socket && user?._id && localStream) {
      socket.emit('start-stream', user._id);
      setIsStreaming(true);
      console.log('[WebRTC] Stream started.');
    }
  }, [socket, user?._id, localStream]);

  // Function to stop the broadcast
  const stopStream = useCallback(() => {
    if (socket && user?._id) {
      socket.emit('stop-stream', user._id); // Inform server
    }
    // Close all peer connections
    peerConnectionsRef.current.forEach(pc => pc.close());
    peerConnectionsRef.current.clear();
    // Stop media tracks
    localStream?.getTracks().forEach(track => track.stop());
    setLocalStream(null);
    setIsStreaming(false);
    console.log('[WebRTC] Stream stopped.');
  }, [socket, user?._id, localStream]);

  useEffect(() => {
    if (!socket || !isStreaming || !localStream) return;

    // Handler for when a new viewer joins
    const handleViewerJoined = async ({ viewerId }: { viewerId: string }) => {
      console.log(`[WebRTC] Viewer ${viewerId} joined. Creating peer connection.`);
      const pc = new RTCPeerConnection(stunServers);
      peerConnectionsRef.current.set(viewerId, pc);

      // Add local stream tracks to the connection
      localStream.getTracks().forEach(track => pc.addTrack(track, localStream));

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('ice-candidate', { to: viewerId, candidate: event.candidate });
        }
      };

      // Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('offer', { to: viewerId, offer });
    };

    // Handler for receiving an answer from a viewer
    const handleAnswer = async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
      const pc = peerConnectionsRef.current.get(from);
      if (pc) {
        console.log(`[WebRTC] Answer received from ${from}.`);
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    };

    // Handler for receiving ICE candidates from a viewer
    const handleIceCandidate = ({ from, candidate }: { from: string; candidate: RTCIceCandidateInit }) => {
      const pc = peerConnectionsRef.current.get(from);
      if (pc) {
        pc.addIceCandidate(new RTCIceCandidate(candidate));
      }
    };

    socket.on('viewer-joined', handleViewerJoined);
    socket.on('answer', handleAnswer);
    socket.on('ice-candidate', handleIceCandidate);

    return () => {
      socket.off('viewer-joined', handleViewerJoined);
      socket.off('answer', handleAnswer);
      socket.off('ice-candidate', handleIceCandidate);
    };
  }, [socket, isStreaming, localStream]);

  return { localStream, isStreaming, startMediaCapture, startStream, stopStream };
};