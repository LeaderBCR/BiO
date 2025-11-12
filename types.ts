export interface ImageData {
  data: string;
  mimeType: string;
}

export interface ProductData {
  images: ImageData[];
  name: string;
  description: string;
  category: string;
}

export interface ScriptData {
  hook: string;
  demo: string;
  review: string;
  cta: string;
}

export interface Scene {
  title: string;
  description: string;
  image: string; // base64 string
  universalVideoPrompt: string;
}

export interface SceneGenerationResult {
    scenes: Scene[];
    fullVoiceOver: string;
}