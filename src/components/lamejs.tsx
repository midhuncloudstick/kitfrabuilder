import * as lamejs from 'lamejs';

export async function convertBlobToMP3(blob: Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const fileReader = new FileReader();

    fileReader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        
        // Convert to MP3
        const mp3Blob = convertAudioBufferToMP3(audioBuffer);
        resolve(mp3Blob);
      } catch (error) {
        reject(error);
      }
    };

    fileReader.onerror = reject;
    fileReader.readAsArrayBuffer(blob);
  });
}

function convertAudioBufferToMP3(audioBuffer: AudioBuffer): Blob {
  const samples = audioBuffer.getChannelData(0); // Mono
  const sampleRate = audioBuffer.sampleRate;
  const mp3encoder = new lamejs.Mp3Encoder(1, sampleRate, 128); // Mono, 128 kbps
  
  const sampleBlockSize = 1152;
  const mp3Data: Int8Array[] = [];
  
  for (let i = 0; i < samples.length; i += sampleBlockSize) {
    const sampleChunk = samples.subarray(i, i + sampleBlockSize);
    const mp3buf = mp3encoder.encodeBuffer(sampleChunk);
    if (mp3buf.length > 0) {
      mp3Data.push(mp3buf);
    }
  }
  
  const mp3buf = mp3encoder.flush();
  if (mp3buf.length > 0) {
    mp3Data.push(mp3buf);
  }
  
  // ✅ Use audio/mpeg instead of audio/mp3
  return new Blob(mp3Data, { type: 'audio/mpeg' });
}
