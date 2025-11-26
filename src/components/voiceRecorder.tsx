import { useState, useEffect } from 'react';
import { AudioRecorder } from 'react-audio-voice-recorder';
import { toast } from 'sonner';
import { Mic, Save, Pause, Trash2, Play, StopCircle, Waves, List } from 'lucide-react';

interface VoiceRecording {
  id: string;
  blob: Blob;
  url: string;
  timestamp: Date;
  size: number; // in KB
}

const VoiceRecorder = () => {
  const [recordings, setRecordings] = useState<VoiceRecording[]>([]);
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);

  // Clean up object URLs when component unmounts
  useEffect(() => {
    return () => {
      recordings.forEach(recording => {
        URL.revokeObjectURL(recording.url);
      });
    };
  }, [recordings]);

  const addRecording = (blob: Blob) => {
    const id = Date.now().toString();
    const url = URL.createObjectURL(blob);
    const size = Math.round(blob.size / 1000);
    
    setRecordings(prev => [
      {
        id,
        blob,
        url,
        timestamp: new Date(),
        size
      },
      ...prev
    ]);
    
    toast.success(`Recording #${recordings.length + 1} saved`);
  };

  const removeRecording = (id: string) => {
    setRecordings(prev => {
      const newRecordings = prev.filter(r => r.id !== id);
      const recordingToRemove = prev.find(r => r.id === id);
      if (recordingToRemove) {
        URL.revokeObjectURL(recordingToRemove.url);
      }
      return newRecordings;
    });
    toast.info("Recording removed");
    
    // Stop playback if removing the currently playing recording
    if (currentlyPlayingId === id) {
      setCurrentlyPlayingId(null);
    }
  };

  const togglePlayback = (id: string) => {
    setCurrentlyPlayingId(prev => prev === id ? null : id);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-4 max-w-md">
      {/* Recorder */}
      <div className="p-3 w-full rounded-lg border border-gray-200 bg-white">
        <AudioRecorder
          classes={{
            AudioRecorderClass: "!text-gray-700",
            AudioRecorderStartSaveClass: "!text-gray-700 hover:!text-blue-600",
            AudioRecorderPauseResumeClass: "!text-gray-700 hover:!text-amber-600",
            AudioRecorderDiscardClass: "!text-gray-700 hover:!text-red-600",
            AudioRecorderTimerClass: "!text-gray-500 !font-mono !text-sm",
          }}
          onRecordingComplete={addRecording}
          downloadOnSavePress={false}
          downloadFileExtension="mp3"
          showVisualizer={true}
          visualizerColor="#6b7280" // gray-500
          
          // Custom Lucide icons
          audioRecorderStartIcon={<Mic className="w-5 h-5" strokeWidth={1.5} />}
          audioRecorderPauseIcon={<Pause className="w-5 h-5" strokeWidth={1.5} />}
          audioRecorderResumeIcon={<Play className="w-5 h-5" strokeWidth={1.5} />}
          audioRecorderSaveIcon={<Save className="w-5 h-5" strokeWidth={1.5} />}
          audioRecorderDiscardIcon={<Trash2 className="w-5 h-5" strokeWidth={1.5} />}
          audioRecorderStatusIcon={<Waves className="w-5 h-5" strokeWidth={1.5} />}
        />
      </div>

      {/* Recordings List */}
      {recordings.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-500">
            <List className="w-4 h-4 mr-2" strokeWidth={1.5} />
            <span>{recordings.length} recording{recordings.length !== 1 ? 's' : ''}</span>
          </div>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {recordings.map(recording => (
              <div 
                key={recording.id} 
                className="flex items-center justify-between p-2 rounded-lg border border-gray-200 bg-white"
              >
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => togglePlayback(recording.id)}
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                    aria-label={currentlyPlayingId === recording.id ? "Pause" : "Play"}
                  >
                    {currentlyPlayingId === recording.id ? 
                      <Pause className="w-5 h-5" strokeWidth={1.5} /> : 
                      <Play className="w-5 h-5" strokeWidth={1.5} />
                    }
                  </button>
                  
                  <div className="text-xs space-y-0.5">
                    <div className="font-medium text-gray-700">
                      {formatTime(recording.timestamp)}
                    </div>
                    <div className="text-gray-500">
                      {recording.size} KB
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => removeRecording(recording.id)}
                  className="text-gray-500 hover:text-red-600 transition-colors"
                  aria-label="Remove recording"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
                
                <audio
                  src={recording.url}
                  onPlay={() => setCurrentlyPlayingId(recording.id)}
                  onPause={() => setCurrentlyPlayingId(null)}
                  onEnded={() => setCurrentlyPlayingId(null)}
                  hidden
                  ref={(audio) => {
                    if (audio) {
                      currentlyPlayingId === recording.id ? audio.play() : audio.pause();
                    }
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;