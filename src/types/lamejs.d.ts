declare module 'lamejs' {
  export class Mp3Encoder {
    constructor(channels: number, samplerate: number, kbps: number);
    encodeBuffer(samples: Int16Array | Float32Array): Uint8Array;
    flush(): Uint8Array;
  }
}
