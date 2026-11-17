/**
 * Media Processing & Audio Extraction Utilities
 * Handles browser-native extraction of audio from video files using Web Audio API,
 * direct text ingestion for text documents, and file format validation.
 */

// Supported extensions and MIME types
export const SUPPORTED_AUDIO_EXTENSIONS = ["mp3", "wav", "m4a", "ogg", "aac"];
export const SUPPORTED_VIDEO_EXTENSIONS = ["mp4", "webm", "mov", "mkv"];
export const SUPPORTED_TEXT_EXTENSIONS = ["txt", "md", "srt", "vtt", "json"];

export const ALL_SUPPORTED_EXTENSIONS = [
  ...SUPPORTED_AUDIO_EXTENSIONS,
  ...SUPPORTED_VIDEO_EXTENSIONS,
  ...SUPPORTED_TEXT_EXTENSIONS
];

/**
 * Detect the high-level category of an uploaded meeting file.
 * @param {File} file
 * @returns {'audio' | 'video' | 'text' | 'unsupported'}
 */
export const detectFileType = (file) => {
  if (!file) return "unsupported";
  const ext = file.name.split(".").pop().toLowerCase();
  const mime = file.type ? file.type.toLowerCase() : "";

  if (SUPPORTED_AUDIO_EXTENSIONS.includes(ext) || mime.startsWith("audio/")) {
    return "audio";
  }
  if (SUPPORTED_VIDEO_EXTENSIONS.includes(ext) || mime.startsWith("video/")) {
    return "video";
  }
  if (
    SUPPORTED_TEXT_EXTENSIONS.includes(ext) ||
    mime.startsWith("text/") ||
    mime === "application/json"
  ) {
    return "text";
  }

  return "unsupported";
};

/**
 * Validates file size, integrity, and supported format.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string, fileType?: string }}
 */
export const validateMeetingFile = (file) => {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  if (file.size === 0) {
    return { valid: false, error: "The selected file is empty (0 bytes). Please upload a valid recording or document." };
  }

  const maxBytes = 250 * 1024 * 1024; // 250MB
  if (file.size > maxBytes) {
    return { valid: false, error: "File exceeds the 250MB size limit. Please upload a smaller file or extract the audio." };
  }

  const fileType = detectFileType(file);
  if (fileType === "unsupported") {
    return {
      valid: false,
      error: `Unsupported file format. Please upload an audio file (${SUPPORTED_AUDIO_EXTENSIONS.join(", ")}), video (${SUPPORTED_VIDEO_EXTENSIONS.join(", ")}), or text transcript (${SUPPORTED_TEXT_EXTENSIONS.join(", ")}).`
    };
  }

  return { valid: true, fileType };
};

/**
 * Converts a Blob or File to a Base64 string.
 * @param {Blob | File} blob
 * @returns {Promise<string>}
 */
export const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      const base64 = typeof result === "string" ? result.split(",")[1] : "";
      resolve(base64);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(blob);
  });
};

/**
 * Reads text content directly from a text-based meeting document.
 * @param {File} file
 * @returns {Promise<string>}
 */
export const readTextFromFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result;
      resolve(typeof text === "string" ? text : "");
    };
    reader.onerror = (err) => reject(new Error("Failed to read text file: " + err.message));
    reader.readAsText(file);
  });
};

/**
 * Encodes an AudioBuffer into standard 16-bit PCM WAV Blob.
 * Downsamples to 16kHz mono for optimal speech-to-text token usage and performance.
 * @param {AudioBuffer} audioBuffer
 * @returns {Blob}
 */
export const audioBufferToWav = (audioBuffer) => {
  const targetSampleRate = 16000;
  const numChannels = 1; // Mono for speech
  
  // Downsample to 16kHz mono
  const offlineCtx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(
    numChannels,
    Math.ceil(audioBuffer.duration * targetSampleRate),
    targetSampleRate
  );

  const source = offlineCtx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(offlineCtx.destination);
  source.start(0);

  return offlineCtx.startRendering().then((renderedBuffer) => {
    const channelData = renderedBuffer.getChannelData(0);
    const numSamples = channelData.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    // Write WAV header (RIFF format)
    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
    view.setUint16(22, numChannels, true); // NumChannels
    view.setUint32(24, targetSampleRate, true); // SampleRate
    view.setUint32(28, targetSampleRate * numChannels * 2, true); // ByteRate
    view.setUint16(32, numChannels * 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample (16 bits)
    writeString(36, "data");
    view.setUint32(40, numSamples * 2, true); // Subchunk2Size

    // Write 16-bit PCM samples
    let offset = 44;
    for (let i = 0; i < numSamples; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, channelData[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }

    return new Blob([view], { type: "audio/wav" });
  });
};

/**
 * Extracts audio track from a video file in the browser using the Web Audio API.
 * Converts the video container's audio track into an audio/wav Blob suitable for transcription.
 * @param {File} videoFile
 * @param {(status: string, percent: number) => void} [progressCallback]
 * @returns {Promise<Blob>}
 */
export const extractAudioFromVideo = async (videoFile, progressCallback) => {
  progressCallback?.("Extracting audio stream from video container...", 25);

  const arrayBuffer = await videoFile.arrayBuffer();
  
  progressCallback?.("Decoding audio frames...", 35);
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Browser does not support Web Audio API decoding.");
  }

  const audioCtx = new AudioContextClass();
  let audioBuffer;
  try {
    audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  } catch (err) {
    throw new Error("Failed to decode audio from video. The video file may be corrupted or lack an audio track.");
  } finally {
    try {
      await audioCtx.close();
    } catch (_) {}
  }

  progressCallback?.("Encoding audio into high-fidelity format...", 45);
  const wavBlob = await audioBufferToWav(audioBuffer);
  return wavBlob;
};
