export class VideoRecorderService {
  private static recorder: MediaRecorder | null = null;
  private static recordedChunks: Blob[] = [];

  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 'MediaRecorder' in window;
  }

  public static startRecording(canvas: HTMLCanvasElement): boolean {
    if (!this.isSupported() || !canvas) return false;

    try {
      this.recordedChunks = [];
      const stream = canvas.captureStream(30); // 30 FPS visual stream
      const options = { mimeType: 'video/webm;codecs=vp9' };

      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        this.recorder = new MediaRecorder(stream);
      } else {
        this.recorder = new MediaRecorder(stream, options);
      }

      this.recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.recordedChunks.push(event.data);
        }
      };

      this.recorder.start(100); // 100ms chunk intervals
      return true;
    } catch (err) {
      console.error('Failed to start canvas video recording:', err);
      return false;
    }
  }

  public static stopRecording(): Promise<{ blob: Blob; url: string; fileName: string } | null> {
    return new Promise((resolve) => {
      if (!this.recorder || this.recorder.state === 'inactive') {
        resolve(null);
        return;
      }

      this.recorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const fileName = `conceptai-3d-visual-${Date.now()}.webm`;
        resolve({ blob, url, fileName });
      };

      this.recorder.stop();
    });
  }

  public static isRecording(): boolean {
    return Boolean(this.recorder && this.recorder.state === 'recording');
  }
}
