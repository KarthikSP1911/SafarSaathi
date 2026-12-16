"use client"

import { useState, useEffect, useRef } from "react"
import { askVoiceGuide, playClips } from "@/lib/audio"
import { motion, AnimatePresence } from "framer-motion"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Mic, MicOff, X, Loader2 } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

interface VoiceModalProps {
  open: boolean
  onClose: () => void
  addMessageToHistory?: (message: Message) => void
}

const VoiceModal: React.FC<VoiceModalProps> = ({ open, onClose, addMessageToHistory }) => {
  const [recording, setRecording] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [response, setResponse] = useState("")
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null)
  const [stoppingRecording, setStoppingRecording] = useState(false) // New state to track stop process

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const historyRef = useRef<Message[]>([])
  const stopPlaybackRef = useRef<() => void>(() => {})

  useEffect(() => {
    if (open) {
      checkMicrophonePermission()
      return
    }
    // Closing discards any recording in progress
    audioChunksRef.current = []
    mediaRecorderRef.current?.stream.getTracks().forEach((track) => track.stop())
    mediaRecorderRef.current = null
    stopPlaybackRef.current()
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current)
    setRecording(false)
    setTranscript("")
    setResponse("")
    setAudioUrl(null)
    setError(null)
    setRecordingTime(0)
  }, [open])

  // Check for microphone permission
  const checkMicrophonePermission = async () => {
    try {
      const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      setPermissionGranted(permissionStatus.state === 'granted');
      
      permissionStatus.onchange = () => {
        setPermissionGranted(permissionStatus.state === 'granted');
      };
    } catch (err) {
      console.log("Permission API not supported, will check when recording starts");
      setPermissionGranted(null);
    }
  };

  // Toggle recording function
  const toggleRecording = async () => {
    console.log("Toggle recording, current state:", recording, "stopping state:", stoppingRecording);
    
    if (recording) {
      if (stoppingRecording) {
        console.log("Already stopping recording, ignoring additional click");
        return;
      }
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  // Start recording function
  const startRecording = async () => {
    console.log("Starting recording...");
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPermissionGranted(true);
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Set up event handlers
      mediaRecorder.ondataavailable = (event) => {
        console.log("Media recorder data available", event.data.size);
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        console.log("MediaRecorder stopped, chunks:", audioChunksRef.current.length);
        setStoppingRecording(false);
        
        if (audioChunksRef.current.length > 0 && !processing) {
          const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType });
          console.log("Created audio blob, size:", audioBlob.size);
          sendAudioToServer(audioBlob);
        } else {
          console.log("No audio chunks to process or already processing");
          if (processing) {
            console.warn("Already processing, not sending new audio");
          }
        }
      };

      mediaRecorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        setError("Recording error occurred");
        setRecording(false);
        setStoppingRecording(false);
      };

      // Start recording
      mediaRecorder.start();
      setRecording(true);
      
      // Start timer for recording duration
      setRecordingTime(0);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      console.log("Recording started successfully");
    } catch (err) {
      console.error("Error starting recording:", err);
      setError("Could not access microphone. Please check permissions.");
      setPermissionGranted(false);
    }
  };

  // Stop recording function
  const stopRecording = async (force = false) => {
    console.log("Stopping recording...", force ? "(forced)" : "");
    try {
      if (!recording && !force) {
        console.log("Not recording, nothing to stop");
        return;
      }

      // Remove duplicate checking of stoppingRecording state
      setStoppingRecording(true);

      if (mediaRecorderRef.current) {
        if (mediaRecorderRef.current.state === "recording") {
          console.log("Stopping MediaRecorder...");
          mediaRecorderRef.current.stop();
        } else {
          console.log("MediaRecorder not in recording state:", mediaRecorderRef.current.state);
        }

        if (mediaRecorderRef.current.stream) {
          console.log("Stopping all tracks in MediaRecorder stream...");
          mediaRecorderRef.current.stream.getTracks().forEach(track => {
            track.stop();
          });
        }
        mediaRecorderRef.current = null;
      } else {
        console.log("No MediaRecorder instance to stop");
      }

      if (recordingTimerRef.current) {
        console.log("Clearing recording timer");
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      setRecording(false);
    } catch (e) {
      console.error("Error stopping recorder:", e);
      setError("Error stopping recording: " + (e instanceof Error ? e.message : String(e)));
      setRecording(false);
    } finally {
      setStoppingRecording(false);
      console.log("Recording stopped (finally).");
    }
  };

  const sendAudioToServer = async (audioBlob: Blob) => {
    setProcessing(true)
    setError(null)
    stopPlaybackRef.current()
    try {
      const reply = await askVoiceGuide(audioBlob, historyRef.current)
      setTranscript(reply.original_text)
      setResponse(reply.text)
      setAudioUrl(reply.audio_chunks[0] ? `data:audio/wav;base64,${reply.audio_chunks[0]}` : null)
      stopPlaybackRef.current = playClips(reply.audio_chunks)

      const turns: Message[] = [
        { id: crypto.randomUUID(), role: "user", content: reply.original_text },
        { id: crypto.randomUUID(), role: "assistant", content: reply.text },
      ]
      historyRef.current = [...historyRef.current, ...turns]
      turns.forEach((turn) => addMessageToHistory?.(turn))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setProcessing(false)
    }
  }

  // Format recording time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Voice Assistant</DialogTitle>
        </DialogHeader>
        
        <div className="flex flex-col items-center space-y-4 py-4">
          {/* Microphone button */}
          <div className="relative">
            <Button
              disabled={processing || permissionGranted === false || stoppingRecording}
              size="lg"
              className={`rounded-full p-8 ${
                recording 
                  ? "bg-red-500 hover:bg-red-600 text-white animate-pulse" 
                  : stoppingRecording
                    ? "bg-yellow-500 text-white"
                    : "bg-teal-600 hover:bg-teal-700 text-white"
              }`}
              onClick={toggleRecording}
              aria-label={recording ? "Stop recording" : "Start recording"}
            >
              {recording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
            </Button>
            
            <AnimatePresence>
              {recording && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="absolute -inset-4 rounded-full border-4 border-red-500"
                >
                  <motion.div
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-full h-full rounded-full bg-red-500/20"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Recording timer */}
          {recording && (
            <div className="text-center text-sm text-red-500 font-semibold mt-2">
              Recording: {formatTime(recordingTime)}
            </div>
          )}
          
          {/* Status text */}
          <div className="text-center text-sm text-gray-500">
            {recording ? (
              "Speak now... Click the microphone again to stop recording"
            ) : stoppingRecording ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Stopping recording...
              </div>
            ) : processing ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing your message...
              </div>
            ) : permissionGranted === false ? (
              "Microphone access denied. Please enable microphone permissions."
            ) : (
              "Click the microphone to start speaking"
            )}
          </div>
          
          {/* Error message */}
          {error && (
            <div className="text-red-500 text-sm mt-2">{error}</div>
          )}
          
          {/* Transcription result */}
          {transcript && (
            <div className="mt-4 p-3 bg-gray-100 rounded-md w-full">
              <p className="text-sm font-medium text-gray-700">You said:</p>
              <p className="text-sm">{transcript}</p>
            </div>
          )}
          
          {/* Response */}
          {response && (
            <div className="mt-2 p-3 bg-teal-50 rounded-md w-full">
              <p className="text-sm font-medium text-teal-700">Response:</p>
              <p className="text-sm">{response}</p>
              
              {/* Audio player */}
              {audioUrl && (
                <div className="mt-2">
                  <audio controls src={audioUrl} className="w-full h-8" />
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-end mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="gap-2"
          >
            <X className="h-4 w-4" /> Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VoiceModal;
