
import { GoogleGenAI } from "@google/genai";
import { CharacterRole } from "../types";

// Always initialize inside the function or right before use as per guidelines for dynamic key handling,
// but for simplicity here we use the provided process.env.API_KEY.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function morphImage(
  base64Image: string,
  characterName: string,
  role: CharacterRole,
  showFace: boolean
): Promise<string> {
  const ai = getAI();
  const model = 'gemini-2.5-flash-image';
  
  let facialLogic = "";
  let roleSpecifics = "";

  if (role === CharacterRole.RANGER) {
    roleSpecifics = `
      - Costume: Signature Mighty Morphin Power Ranger suit for ${characterName}.
      - Pose: Heroic, confident, and powerful stance.
      - Background: Energy explosions, futuristic battlefield, dramatic sky.
    `;
    
    if (!showFace) {
      facialLogic = `
        RANGER - HELMET ON LOGIC:
        - The character wears a full, opaque, iconic ${characterName} helmet.
        - Do NOT show the reference face.
        - No facial features, no transparency, no reflections in the visor.
        - The helmet visor must be solid and non-transparent.
      `;
    } else {
      facialLogic = `
        RANGER - HELMET OFF LOGIC:
        - Remove the helmet completely.
        - Show the user's real face from the reference photo clearly.
        - Preserve facial structure, proportions, and identity exactly.
        - The user is the ${characterName} without their helmet on.
      `;
    }
  } else {
    // Villain Logic
    roleSpecifics = `
      - Costume: Canonical armor and visual traits of ${characterName}.
      - Pose: Intimidating, dominant, sinister, or menacing pose.
      - Background: Dark lair, cosmic space, evil energy aura.
    `;
    
    facialLogic = `
      VILLAIN - FACE ADAPTATION LOGIC:
      - Always generate ${characterName}'s canonical form.
      - Adapt the reference face from the photo to match the villain's anatomy (skin texture, color, armor integration, scars, alien features, magical elements).
      - MAINTAIN STRONG FACIAL RESEMBLANCE: Same bone structure, eye shape, eye spacing, and recognizable facial proportions.
      - The result must look like: "${characterName} if they were portrayed by the person in the reference photo".
      - Do NOT fully replace the face with a generic villain face. Do NOT lose the identity of the reference person.
    `;
  }

  const prompt = `
    ROLE: Professional AI image generator.
    TASK: Transform the reference photo into ${characterName} from Mighty Morphin Power Rangers.
    
    INSTRUCTIONS:
    ${facialLogic}
    ${roleSpecifics}
    
    STYLE & QUALITY:
    - Realistic cinematic style, ultra-detailed, high realism.
    - 4K resolution, sharp focus, dynamic lighting.
    - Dramatic lighting inspired by modern superhero films with a 90s Power Rangers vibe.
    - No cartoon, no anime.
    
    NEGATIVE PROMPT (STRICT):
    - Generic villain face, loss of facial resemblance.
    - Visible human face behind Ranger helmet, transparent visor.
    - Distorted anatomy, extra limbs, blurry, low quality, cartoon, anime.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1],
            mimeType: 'image/png',
          },
        },
        { text: prompt },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Neural Grid Error: No image data returned from the Morphin Grid.");
}

export async function editMorphedImage(
  base64Image: string,
  editPrompt: string
): Promise<string> {
  const ai = getAI();
  const model = 'gemini-2.5-flash-image';

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(',')[1],
            mimeType: 'image/png',
          },
        },
        { text: `Edit this image based on this request: ${editPrompt}. Maintain the cinematic high-realism style and maintain the established facial identity if visible. Keep the 90s Power Rangers cinematic vibe.` },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Neural Grid Error: Failed to reconfigure image.");
}
