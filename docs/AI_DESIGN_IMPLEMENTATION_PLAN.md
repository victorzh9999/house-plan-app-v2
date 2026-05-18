# AI-Powered Custom Design - Detailed Implementation Plan

## Architecture Overview

```
User Input → LLM Design Spec → 2D Generation → 3D Generation → Furnished Layouts → Database/Storage
```

---

## Phase 1: Enhanced LLM-Powered Structured Design Spec Generation

### Step 1.1: Create Design Specification Service

**File**: `server/services/designSpecService.ts`

```typescript
import { invokeLLM } from "../_core/llm";

export interface DesignRequirements {
  prompt: string;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  style?: string;
  budget?: string;
  specialRequirements?: string;
}

export interface RoomSpec {
  id: string;
  name: string;
  type: 'bedroom' | 'bathroom' | 'kitchen' | 'living_room' | 'dining_room' | 'garage' | 'utility' | 'hallway' | 'closet' | 'office' | 'other';
  dimensions: { width: number; height: number }; // in feet
  area: number; // square feet
  position: { x: number; y: number }; // coordinates for 2D layout
  adjacentTo: string[]; // room IDs
  features: string[]; // e.g., "walk-in closet", "en-suite bathroom"
  windows: number;
  doors: Array<{ type: 'standard' | 'french' | 'sliding' | 'pocket'; position: string }>;
}

export interface DesignSpec {
  metadata: {
    bedrooms: number;
    bathrooms: number;
    totalSquareFootage: number;
    style: string;
    budget: string;
    floors: number;
  };
  rooms: RoomSpec[];
  circulation: {
    hallways: Array<{ from: string; to: string; width: number }>;
    stairs?: { location: string; type: 'straight' | 'L-shaped' | 'U-shaped' | 'spiral' };
    entryPoints: Array<{ location: string; type: 'main' | 'garage' | 'back' | 'side' }>;
  };
  utilities: {
    plumbing: { fixtures: string[]; locations: string[] };
    electrical: { outlets: number; lighting: string[] };
    hvac: { system: string; zones: number };
  };
  exterior: {
    wallMaterial: string;
    roofType: string;
    foundation: string;
    exteriorFeatures: string[]; // e.g., "covered porch", "deck", "patio"
  };
  compliance: {
    buildingCode: string;
    zoningCompliant: boolean;
    notes: string[];
  };
}

export async function generateDesignSpec(requirements: DesignRequirements): Promise<DesignSpec> {
  const systemPrompt = `You are an expert residential architect with 20+ years of experience. 
You specialize in creating efficient, code-compliant, and beautiful home designs.

Key Principles:
1. Room Adjacency: Bedrooms grouped together, kitchen near dining, bathrooms accessible
2. Circulation: Efficient hallway placement, minimal wasted space
3. Natural Light: Windows on multiple walls, strategic placement
4. Building Codes: Follow IRC (International Residential Code) standards
5. Room Sizes: 
   - Master bedroom: 14x16 ft minimum
   - Secondary bedroom: 10x12 ft minimum
   - Kitchen: 10x12 ft minimum
   - Living room: 14x16 ft minimum
   - Bathroom: 5x8 ft minimum
   - Hallways: 3-4 ft wide

Always generate practical, buildable designs that maximize space efficiency.`;

  const userPrompt = `Generate a detailed architectural design specification for a house with these requirements:

${requirements.prompt}

Details:
- Bedrooms: ${requirements.bedrooms || 'not specified'}
- Bathrooms: ${requirements.bathrooms || 'not specified'}  
- Square Footage: ${requirements.squareFootage || 'flexible'}
- Style: ${requirements.style || 'Modern'}
- Budget: ${requirements.budget || 'moderate'}
- Special Requirements: ${requirements.specialRequirements || 'none'}

Generate a complete design specification with room layouts, dimensions, positions, adjacencies, and all architectural details.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "design_specification",
        strict: true,
        schema: {
          type: "object",
          required: ["metadata", "rooms", "circulation", "utilities", "exterior", "compliance"],
          properties: {
            metadata: {
              type: "object",
              required: ["bedrooms", "bathrooms", "totalSquareFootage", "style", "budget", "floors"],
              properties: {
                bedrooms: { type: "number" },
                bathrooms: { type: "number" },
                totalSquareFootage: { type: "number" },
                style: { type: "string" },
                budget: { type: "string" },
                floors: { type: "number" }
              },
              additionalProperties: false
            },
            rooms: {
              type: "array",
              items: {
                type: "object",
                required: ["id", "name", "type", "dimensions", "area", "position", "adjacentTo", "features", "windows", "doors"],
                properties: {
                  id: { type: "string" },
                  name: { type: "string" },
                  type: { 
                    type: "string",
                    enum: ["bedroom", "bathroom", "kitchen", "living_room", "dining_room", "garage", "utility", "hallway", "closet", "office", "other"]
                  },
                  dimensions: {
                    type: "object",
                    required: ["width", "height"],
                    properties: {
                      width: { type: "number" },
                      height: { type: "number" }
                    },
                    additionalProperties: false
                  },
                  area: { type: "number" },
                  position: {
                    type: "object",
                    required: ["x", "y"],
                    properties: {
                      x: { type: "number" },
                      y: { type: "number" }
                    },
                    additionalProperties: false
                  },
                  adjacentTo: {
                    type: "array",
                    items: { type: "string" }
                  },
                  features: {
                    type: "array",
                    items: { type: "string" }
                  },
                  windows: { type: "number" },
                  doors: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["type", "position"],
                      properties: {
                        type: { 
                          type: "string",
                          enum: ["standard", "french", "sliding", "pocket"]
                        },
                        position: { type: "string" }
                      },
                      additionalProperties: false
                    }
                  }
                },
                additionalProperties: false
              }
            },
            circulation: {
              type: "object",
              required: ["hallways", "entryPoints"],
              properties: {
                hallways: {
                  type: "array",
                  items: {
                    type: "object",
                    required: ["from", "to", "width"],
                    properties: {
                      from: { type: "string" },
                      to: { type: "string" },
                      width: { type: "number" }
                    },
                    additionalProperties: false
                  }
                },
                stairs: {
                  type: "object",
                  required: ["location", "type"],
                  properties: {
                    location: { type: "string" },
                    type: { 
                      type: "string",
                      enum: ["straight", "L-shaped", "U-shaped", "spiral"]
                    }
                  },
                  additionalProperties: false
                },
                entryPoints: {
                  type: "array",
                  items: {
                    type: "object",
                    required: ["location", "type"],
                    properties: {
                      location: { type: "string" },
                      type: { 
                        type: "string",
                        enum: ["main", "garage", "back", "side"]
                      }
                    },
                    additionalProperties: false
                  }
                }
              },
              additionalProperties: false
            },
            utilities: {
              type: "object",
              required: ["plumbing", "electrical", "hvac"],
              properties: {
                plumbing: {
                  type: "object",
                  required: ["fixtures", "locations"],
                  properties: {
                    fixtures: {
                      type: "array",
                      items: { type: "string" }
                    },
                    locations: {
                      type: "array",
                      items: { type: "string" }
                    }
                  },
                  additionalProperties: false
                },
                electrical: {
                  type: "object",
                  required: ["outlets", "lighting"],
                  properties: {
                    outlets: { type: "number" },
                    lighting: {
                      type: "array",
                      items: { type: "string" }
                    }
                  },
                  additionalProperties: false
                },
                hvac: {
                  type: "object",
                  required: ["system", "zones"],
                  properties: {
                    system: { type: "string" },
                    zones: { type: "number" }
                  },
                  additionalProperties: false
                }
              },
              additionalProperties: false
            },
            exterior: {
              type: "object",
              required: ["wallMaterial", "roofType", "foundation", "exteriorFeatures"],
              properties: {
                wallMaterial: { type: "string" },
                roofType: { type: "string" },
                foundation: { type: "string" },
                exteriorFeatures: {
                  type: "array",
                  items: { type: "string" }
                }
              },
              additionalProperties: false
            },
            compliance: {
              type: "object",
              required: ["buildingCode", "zoningCompliant", "notes"],
              properties: {
                buildingCode: { type: "string" },
                zoningCompliant: { type: "boolean" },
                notes: {
                  type: "array",
                  items: { type: "string" }
                }
              },
              additionalProperties: false
            }
          },
          additionalProperties: false
        }
      }
    },
    maxTokens: 4000
  });

  const content = response.choices[0].message.content;
  const designSpec = typeof content === "string" ? JSON.parse(content) : content;
  
  return designSpec as DesignSpec;
}

// Validation function
export async function validateDesignSpec(spec: DesignSpec): Promise<{ valid: boolean; errors: string[] }> {
  const errors: string[] = [];
  
  // Check total square footage matches rooms
  const totalRoomArea = spec.rooms.reduce((sum, room) => sum + room.area, 0);
  if (Math.abs(totalRoomArea - spec.metadata.totalSquareFootage) > spec.metadata.totalSquareFootage * 0.15) {
    errors.push(`Room areas (${totalRoomArea} sq ft) don't match total (${spec.metadata.totalSquareFootage} sq ft)`);
  }
  
  // Check room counts
  const bedroomCount = spec.rooms.filter(r => r.type === 'bedroom').length;
  if (bedroomCount !== spec.metadata.bedrooms) {
    errors.push(`Bedroom count mismatch: ${bedroomCount} vs ${spec.metadata.bedrooms}`);
  }
  
  // Check minimum room sizes
  for (const room of spec.rooms) {
    if (room.type === 'bedroom' && room.area < 100) {
      errors.push(`${room.name} is too small (${room.area} sq ft, minimum 100)`);
    }
    if (room.type === 'bathroom' && room.area < 40) {
      errors.push(`${room.name} is too small (${room.area} sq ft, minimum 40)`);
    }
  }
  
  return { valid: errors.length === 0, errors };
}

// Refinement function - if validation fails
export async function refineDesignSpec(spec: DesignSpec, validationErrors: string[]): Promise<DesignSpec> {
  const prompt = `The following design has issues that need to be fixed:

Issues:
${validationErrors.map((e, i) => `${i + 1}. ${e}`).join('\n')}

Original Design:
${JSON.stringify(spec, null, 2)}

Please generate a corrected design specification that addresses all these issues while maintaining the overall design intent.`;

  const response = await invokeLLM({
    messages: [
      { 
        role: "system", 
        content: "You are an expert architect. Fix the design issues while maintaining quality." 
      },
      { role: "user", content: prompt }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "refined_design",
        schema: spec as any // Use same schema as original
      }
    }
  });

  const content = response.choices[0].message.content;
  return typeof content === "string" ? JSON.parse(content) : content;
}
```

**API Calls**:
- `invokeLLM()` from `server/_core/llm.ts`
- Uses OpenAI/Anthropic structured output with strict JSON schema
- 2-3 API calls: initial generation, validation, refinement if needed

---

## Phase 2: 2D Floor Plan Generation

### Step 2.1: SVG Floor Plan Generator Service

**File**: `server/services/floorPlanService.ts`

```typescript
import { DesignSpec } from "./designSpecService";
import { invokeLLM } from "../_core/llm";
import { storagePut } from "../storage";

export interface FloorPlan2D {
  svgCode: string;
  imageUrl: string;
  dimensions: { width: number; height: number };
  scale: number; // pixels per foot
}

export async function generate2DFloorPlanSVG(designSpec: DesignSpec): Promise<string> {
  const prompt = `Generate a professional architectural 2D floor plan as SVG code.

Design Specification:
${JSON.stringify(designSpec, null, 2)}

SVG Requirements:
1. Canvas size: 1200x1200 viewBox
2. Scale: ${designSpec.metadata.totalSquareFootage > 2000 ? '10' : '15'} pixels = 1 foot
3. Wall thickness: 6 inches (represented as 5-7 pixels)
4. Draw walls as black lines (stroke: #000, stroke-width: 6)
5. Draw doors as arcs (show swing direction)
6. Draw windows as double lines (3px gap)
7. Label each room with name and dimensions
8. Add dimension lines with measurements
9. Include compass rose (North arrow)
10. Add title block with total sq ft, bedrooms, bathrooms
11. Use a clean, professional architectural style

Example wall:
<line x1="100" y1="100" x2="300" y2="100" stroke="#000" stroke-width="6"/>

Example door:
<path d="M 200 100 Q 250 100 250 150" stroke="#000" stroke-width="2" fill="none"/>

Example window:
<g>
  <line x1="100" y1="100" x2="150" y1="100" stroke="#000" stroke-width="2"/>
  <line x1="100" y1="103" x2="150" y1="103" stroke="#000" stroke-width="2"/>
</g>

Generate the complete SVG code including <svg> root element with proper viewBox and styling.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert in generating architectural SVG floor plans. Output only valid SVG code."
      },
      { role: "user", content: prompt }
    ],
    maxTokens: 8000
  });

  let svgCode = response.choices[0].message.content;
  if (typeof svgCode !== "string") {
    svgCode = JSON.stringify(svgCode);
  }
  
  // Extract SVG code if wrapped in markdown
  const svgMatch = svgCode.match(/<svg[\s\S]*<\/svg>/i);
  if (svgMatch) {
    svgCode = svgMatch[0];
  }
  
  return svgCode;
}

// Alternative: Use Canvas to programmatically draw floor plan
export async function generate2DFloorPlanCanvas(designSpec: DesignSpec): Promise<string> {
  // This would use node-canvas or similar to draw programmatically
  // Provides more control than LLM-generated SVG
  
  const { createCanvas } = await import('canvas');
  const canvas = createCanvas(1200, 1200);
  const ctx = canvas.getContext('2d');
  
  const scale = 15; // pixels per foot
  
  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1200, 1200);
  
  // Draw each room
  for (const room of designSpec.rooms) {
    const x = room.position.x * scale;
    const y = room.position.y * scale;
    const width = room.dimensions.width * scale;
    const height = room.dimensions.height * scale;
    
    // Draw walls
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, width, height);
    
    // Fill room
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(x + 3, y + 3, width - 6, height - 6);
    
    // Room label
    ctx.fillStyle = '#000000';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(room.name, x + width / 2, y + height / 2 - 10);
    ctx.font = '12px Arial';
    ctx.fillText(`${room.dimensions.width}' x ${room.dimensions.height}'`, x + width / 2, y + height / 2 + 10);
    
    // Draw doors
    for (const door of room.doors) {
      // Simplified door drawing logic
      drawDoor(ctx, x, y, width, height, door.position);
    }
  }
  
  // Convert canvas to PNG buffer
  const buffer = canvas.toBuffer('image/png');
  
  // Upload to storage
  const filename = `floorplan-2d-${Date.now()}.png`;
  const imageUrl = await storagePut(filename, buffer, 'image/png');
  
  return imageUrl;
}

function drawDoor(ctx: any, x: number, y: number, width: number, height: number, position: string) {
  // Draw door arc based on position (top, bottom, left, right)
  const doorWidth = 36; // 3 feet
  
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  
  if (position.includes('top')) {
    const doorX = x + width / 2 - doorWidth / 2;
    ctx.beginPath();
    ctx.arc(doorX, y, doorWidth, 0, Math.PI / 2);
    ctx.stroke();
  }
  // ... similar for other positions
}

// Convert SVG to PNG using external service or library
export async function convertSvgToPng(svgCode: string): Promise<Buffer> {
  // Option 1: Use sharp library (recommended)
  const sharp = await import('sharp');
  const pngBuffer = await sharp.default(Buffer.from(svgCode))
    .png()
    .resize(2400, 2400) // High resolution
    .toBuffer();
  return pngBuffer;
  
  // Option 2: Use external API like CloudConvert
  // const response = await fetch('https://api.cloudconvert.com/v2/convert', {
  //   method: 'POST',
  //   body: JSON.stringify({ svg: svgCode, format: 'png' })
  // });
}

export async function generate2DFloorPlan(designSpec: DesignSpec): Promise<FloorPlan2D> {
  // Generate SVG
  const svgCode = await generate2DFloorPlanSVG(designSpec);
  
  // Convert to PNG
  const pngBuffer = await convertSvgToPng(svgCode);
  
  // Upload to storage
  const filename = `floorplan-2d-${Date.now()}.png`;
  const imageUrl = await storagePut(filename, pngBuffer, 'image/png');
  
  return {
    svgCode,
    imageUrl,
    dimensions: { width: 1200, height: 1200 },
    scale: 15
  };
}
```

**Dependencies to Add** (update package.json):
```json
{
  "dependencies": {
    "canvas": "^2.11.2",
    "sharp": "^0.33.2"
  }
}
```

**API Calls**:
- `invokeLLM()` - 1 call to generate SVG code
- `storagePut()` - Upload final image to storage
- Optional: External SVG-to-PNG conversion API

---

## Phase 3: 3D Exterior Views with Landscaping

### Step 3.1: 3D Rendering Service

**File**: `server/services/rendering3DService.ts`

```typescript
import { DesignSpec } from "./designSpecService";
import { generateImage } from "../_core/imageGeneration";

export interface View3D {
  viewType: 'front' | 'back' | 'side-left' | 'side-right' | 'aerial' | 'perspective';
  imageUrl: string;
  prompt: string;
}

export async function generate3DExteriorView(
  designSpec: DesignSpec, 
  viewType: View3D['viewType']
): Promise<View3D> {
  
  const styleDescriptions = {
    'Modern': 'clean lines, large windows, flat roof, minimalist design, concrete and glass',
    'Traditional': 'gable roof, symmetrical facade, classic proportions, brick or siding',
    'Contemporary': 'mixed materials, geometric shapes, large glass panels, flat and pitched roofs',
    'Rustic': 'natural materials, wood siding, stone accents, covered porch',
    'Mediterranean': 'stucco walls, terracotta tile roof, arched windows, courtyard'
  };
  
  const viewAngles = {
    'front': 'front elevation view, eye level, centered',
    'back': 'rear elevation view, showing backyard, eye level',
    'side-left': 'left side elevation, three-quarter view',
    'side-right': 'right side elevation, three-quarter view',
    'aerial': 'aerial view, 45-degree angle, showing roof and full property',
    'perspective': 'three-quarter perspective view, showing two sides and front'
  };
  
  const styleDesc = styleDescriptions[designSpec.metadata.style as keyof typeof styleDescriptions] || 'modern design';
  const viewAngle = viewAngles[viewType];
  
  const prompt = `Professional architectural rendering of a ${designSpec.metadata.style} style house:

Architecture:
- ${designSpec.metadata.bedrooms} bedrooms, ${designSpec.metadata.bathrooms} bathrooms
- ${designSpec.metadata.totalSquareFootage} square feet
- ${designSpec.metadata.floors} ${designSpec.metadata.floors > 1 ? 'stories' : 'story'}
- ${styleDesc}
- Exterior: ${designSpec.exterior.wallMaterial}, ${designSpec.exterior.roofType}
- Features: ${designSpec.exterior.exteriorFeatures.join(', ')}

View: ${viewAngle}

Landscaping:
- Well-maintained lawn with green grass
- Mature trees and shrubs strategically placed
- Flower beds along the foundation
- Paved driveway and walkway
- Professional landscape lighting

Environment:
- Bright sunny day, blue sky with few clouds
- Natural shadows that show depth
- Golden hour lighting for warm ambiance
- Photorealistic quality, architectural photography style
- 8K resolution, highly detailed

Style: Professional architectural photography, magazine quality, realistic materials and textures`;

  const { url } = await generateImage({ prompt });
  
  if (!url) {
    throw new Error(`Failed to generate ${viewType} view`);
  }
  
  return {
    viewType,
    imageUrl: url,
    prompt
  };
}

export async function generateAll3DViews(designSpec: DesignSpec): Promise<View3D[]> {
  const viewTypes: View3D['viewType'][] = ['front', 'back', 'aerial', 'perspective'];
  
  // Generate all views in parallel
  const viewPromises = viewTypes.map(viewType => 
    generate3DExteriorView(designSpec, viewType)
  );
  
  const views = await Promise.all(viewPromises);
  return views;
}

// Advanced: Use 2D floor plan as reference for 3D generation
export async function generate3DFromFloorPlan(
  designSpec: DesignSpec,
  floorPlan2DUrl: string,
  viewType: View3D['viewType']
): Promise<View3D> {
  
  const prompt = `Convert this 2D architectural floor plan into a professional 3D rendering:

View: ${viewType}
Style: ${designSpec.metadata.style}
Exterior: ${designSpec.exterior.wallMaterial}, ${designSpec.exterior.roofType}

Show the house as a photorealistic 3D exterior view with landscaping, following the exact layout from the floor plan. Include trees, grass, driveway, and proper architectural details.`;

  const { url } = await generateImage({
    prompt,
    originalImages: [{
      url: floorPlan2DUrl,
      mimeType: 'image/png'
    }]
  });
  
  if (!url) {
    throw new Error(`Failed to generate ${viewType} view from floor plan`);
  }
  
  return {
    viewType,
    imageUrl: url!,
    prompt
  };
}

// Generate multiple variations for user selection
export async function generate3DVariations(
  designSpec: DesignSpec,
  viewType: View3D['viewType'],
  count: number = 3
): Promise<View3D[]> {
  
  const variations = await Promise.all(
    Array(count).fill(null).map(() => 
      generate3DExteriorView(designSpec, viewType)
    )
  );
  
  return variations;
}
```

**API Calls**:
- `generateImage()` from `server/_core/imageGeneration.ts`
- Uses DALL-E 3, Stable Diffusion, or Midjourney API
- 4-6 API calls for multiple views (can run in parallel)
- Optional: Additional calls for variations

---

## Phase 4: Furnished Layout Generation

### Step 4.1: Interior Rendering Service

**File**: `server/services/interiorRenderingService.ts`

```typescript
import { DesignSpec, RoomSpec } from "./designSpecService";
import { generateImage } from "../_core/imageGeneration";

export interface FurnishedLayout {
  roomId: string;
  roomName: string;
  viewType: '2d-plan' | '3d-render';
  imageUrl: string;
  furnitureList: string[];
  prompt: string;
}

export async function generateFurnished2DPlan(designSpec: DesignSpec): Promise<FurnishedLayout> {
  const roomsList = designSpec.rooms
    .filter(r => !['hallway', 'closet', 'utility'].includes(r.type))
    .map(r => `${r.name} (${r.dimensions.width}' x ${r.dimensions.height}')`)
    .join(', ');
  
  const prompt = `Professional architectural 2D floor plan with furniture layout:

House Details:
- Style: ${designSpec.metadata.style}
- Rooms: ${roomsList}
- Total: ${designSpec.metadata.totalSquareFootage} sq ft

Requirements:
1. Show complete floor plan with walls, doors, and windows
2. Include furniture symbols in each room:
   - Bedrooms: bed, nightstands, dresser, closet
   - Living room: sofa, chairs, coffee table, TV stand
   - Kitchen: island, appliances, dining table
   - Bathrooms: vanity, toilet, shower/tub
3. Show furniture dimensions and spacing
4. Follow proper furniture placement guidelines
5. Black and white technical drawing style
6. Include legend with furniture symbols
7. Add dimension lines and measurements
8. Professional architectural quality

Style: Top-down view, architectural floor plan, technical drawing, highly detailed`;

  const { url } = await generateImage({ prompt });
  
  if (!url) {
    throw new Error('Failed to generate furnished 2D plan');
  }
  
  return {
    roomId: 'full-house',
    roomName: 'Complete Floor Plan',
    viewType: '2d-plan',
    imageUrl: url,
    furnitureList: ['All rooms furnished'],
    prompt
  };
}

export async function generate3DInteriorRender(
  room: RoomSpec,
  style: string
): Promise<FurnishedLayout> {
  
  const furnitureByRoomType: Record<string, string[]> = {
    'bedroom': ['bed', 'nightstands', 'dresser', 'closet', 'reading chair', 'area rug'],
    'bathroom': ['vanity', 'mirror', 'toilet', 'shower/bathtub', 'towel rack', 'storage'],
    'kitchen': ['cabinets', 'island', 'appliances', 'dining table', 'chairs', 'pendant lights'],
    'living_room': ['sofa', 'armchairs', 'coffee table', 'TV unit', 'side tables', 'area rug', 'artwork'],
    'dining_room': ['dining table', 'chairs', 'buffet', 'chandelier', 'area rug'],
    'office': ['desk', 'office chair', 'bookshelf', 'filing cabinet', 'desk lamp'],
    'garage': ['storage cabinets', 'workbench', 'overhead storage', 'bike rack']
  };
  
  const furniture = furnitureByRoomType[room.type] || ['appropriate furniture'];
  
  const styleDescriptions: Record<string, string> = {
    'Modern': 'sleek minimalist furniture, neutral colors, clean lines, minimal decor',
    'Traditional': 'classic furniture, warm colors, ornate details, traditional decor',
    'Contemporary': 'modern furniture with character, bold colors, artistic pieces',
    'Rustic': 'natural wood furniture, earth tones, cozy textures, farmhouse style',
    'Mediterranean': 'wrought iron, warm colors, terracotta, arched details'
  };
  
  const styleDesc = styleDescriptions[style] || 'modern contemporary';
  
  const prompt = `Professional 3D interior design rendering:

Room: ${room.name}
Type: ${room.type.replace('_', ' ')}
Size: ${room.dimensions.width}' x ${room.dimensions.height}' (${room.area} sq ft)
Style: ${style} - ${styleDesc}

Furniture: ${furniture.join(', ')}
Features: ${room.features.join(', ')}
Windows: ${room.windows} window${room.windows !== 1 ? 's' : ''}

Requirements:
1. Fully furnished and decorated room
2. Realistic furniture placement and proportions
3. Proper scale and spacing
4. Natural lighting from windows
5. Matching color scheme and style
6. High-quality textures and materials
7. Professional interior design quality
8. Warm and inviting atmosphere
9. Photorealistic rendering
10. Magazine-quality interior photography

Lighting: Bright natural light, warm color temperature, soft shadows
Camera: Eye level, wide angle showing full room layout
Quality: 8K resolution, photorealistic, architectural digest style`;

  const { url } = await generateImage({ prompt });
  
  if (!url) {
    throw new Error(`Failed to generate 3D render for ${room.name}`);
  }
  
  return {
    roomId: room.id,
    roomName: room.name,
    viewType: '3d-render',
    imageUrl: url,
    furnitureList: furniture,
    prompt
  };
}

export async function generateAllInteriorRenders(designSpec: DesignSpec): Promise<FurnishedLayout[]> {
  // Generate 2D furnished plan
  const furnished2D = await generateFurnished2DPlan(designSpec);
  
  // Select important rooms for 3D rendering (skip hallways, closets, etc.)
  const importantRooms = designSpec.rooms.filter(room => 
    !['hallway', 'closet', 'utility'].includes(room.type)
  );
  
  // Limit to top 6 rooms to control costs
  const roomsToRender = importantRooms.slice(0, 6);
  
  // Generate 3D renders in parallel (batch of 3 at a time to avoid rate limits)
  const renders3D: FurnishedLayout[] = [];
  
  for (let i = 0; i < roomsToRender.length; i += 3) {
    const batch = roomsToRender.slice(i, i + 3);
    const batchResults = await Promise.all(
      batch.map(room => generate3DInteriorRender(room, designSpec.metadata.style))
    );
    renders3D.push(...batchResults);
  }
  
  return [furnished2D, ...renders3D];
}

// Generate alternate furniture arrangements
export async function generateAlternateFurnitureLayout(
  room: RoomSpec,
  style: string,
  variation: number
): Promise<FurnishedLayout> {
  const variations = [
    'minimalist arrangement with open space',
    'cozy arrangement with more seating',
    'formal arrangement optimized for entertaining'
  ];
  
  const variationDesc = variations[variation % variations.length];
  
  // Similar to generate3DInteriorRender but with variation prompt
  const prompt = `[Same base prompt] + Layout variation: ${variationDesc}`;
  
  const { url } = await generateImage({ prompt });
  
  return {
    roomId: room.id,
    roomName: `${room.name} - Variation ${variation + 1}`,
    viewType: '3d-render',
    imageUrl: url!,
    furnitureList: [],
    prompt
  };
}
```

**API Calls**:
- `generateImage()` - Multiple calls (1 for 2D + 6 for 3D interiors)
- Batched execution to respect rate limits
- Total: 7-10 image generation calls

---

## Phase 5: Complete Workflow Integration

### Step 5.1: Master Orchestration Service

**File**: `server/services/aiDesignOrchestrator.ts`

```typescript
import { 
  generateDesignSpec, 
  validateDesignSpec, 
  refineDesignSpec,
  DesignRequirements,
  DesignSpec 
} from "./designSpecService";
import { generate2DFloorPlan, FloorPlan2D } from "./floorPlanService";
import { generateAll3DViews, View3D } from "./rendering3DService";
import { generateAllInteriorRenders, FurnishedLayout } from "./interiorRenderingService";
import * as db from "../db";

export interface GenerationProgress {
  stage: 'prompt' | 'spec' | '2d' | '3d' | 'furnished' | 'complete' | 'error';
  progress: number; // 0-100
  message: string;
  error?: string;
}

export interface CompleteDesign {
  requestId: number;
  designSpec: DesignSpec;
  floorPlan2D: FloorPlan2D;
  views3D: View3D[];
  furnishedLayouts: FurnishedLayout[];
  estimatedCost: number;
  generationTime: number; // seconds
}

export class AIDesignOrchestrator {
  private userId: number;
  private requestId: number | null = null;
  private progressCallback?: (progress: GenerationProgress) => void;
  
  constructor(userId: number, progressCallback?: (progress: GenerationProgress) => void) {
    this.userId = userId;
    this.progressCallback = progressCallback;
  }
  
  private updateProgress(stage: GenerationProgress['stage'], progress: number, message: string) {
    if (this.progressCallback) {
      this.progressCallback({ stage, progress, message });
    }
    
    // Also update database
    if (this.requestId) {
      db.updateCustomizationRequest(this.requestId, {
        generationStage: stage,
        status: stage === 'complete' ? 'generated' : 'in_progress'
      } as any);
    }
  }
  
  async generateCompleteDesign(requirements: DesignRequirements): Promise<CompleteDesign> {
    const startTime = Date.now();
    
    try {
      // Create request record
      this.updateProgress('prompt', 0, 'Creating design request...');
      this.requestId = await db.createCustomizationRequest({
        userId: this.userId,
        prompt: requirements.prompt,
        bedrooms: requirements.bedrooms,
        bathrooms: requirements.bathrooms,
        squareFootage: requirements.squareFootage,
        style: requirements.style,
        budget: requirements.budget,
        specialRequirements: requirements.specialRequirements,
        status: 'in_progress',
        generationStage: 'prompt'
      } as any);
      
      // Step 1: Generate design specification
      this.updateProgress('spec', 10, 'Generating architectural design specification...');
      let designSpec = await generateDesignSpec(requirements);
      
      // Validate and refine if needed
      this.updateProgress('spec', 20, 'Validating design...');
      const validation = await validateDesignSpec(designSpec);
      
      if (!validation.valid) {
        this.updateProgress('spec', 25, 'Refining design to fix issues...');
        designSpec = await refineDesignSpec(designSpec, validation.errors);
      }
      
      // Save design spec
      await db.updateCustomizationRequest(this.requestId, {
        designSpec: JSON.stringify(designSpec)
      } as any);
      
      // Step 2: Generate 2D floor plan
      this.updateProgress('2d', 35, 'Generating 2D floor plan...');
      const floorPlan2D = await generate2DFloorPlan(designSpec);
      
      await db.updateCustomizationRequest(this.requestId, {
        floorPlan2dSvg: floorPlan2D.svgCode,
        floorPlan2dImageUrl: floorPlan2D.imageUrl
      } as any);
      
      // Step 3: Generate 3D exterior views
      this.updateProgress('3d', 50, 'Generating 3D exterior views...');
      const views3D = await generateAll3DViews(designSpec);
      
      await db.updateCustomizationRequest(this.requestId, {
        view3dExteriorUrls: JSON.stringify(views3D.map(v => ({
          type: v.viewType,
          url: v.imageUrl
        })))
      } as any);
      
      // Step 4: Generate furnished layouts
      this.updateProgress('furnished', 70, 'Generating furnished interior layouts...');
      const furnishedLayouts = await generateAllInteriorRenders(designSpec);
      
      await db.updateCustomizationRequest(this.requestId, {
        furnishedLayoutUrls: JSON.stringify(furnishedLayouts.map(f => ({
          roomId: f.roomId,
          roomName: f.roomName,
          viewType: f.viewType,
          url: f.imageUrl
        })))
      } as any);
      
      // Calculate estimated cost
      this.updateProgress('complete', 90, 'Calculating pricing...');
      const estimatedCost = this.calculateCost(designSpec);
      
      // Mark as complete
      this.updateProgress('complete', 100, 'Design generation complete!');
      await db.updateCustomizationRequest(this.requestId, {
        status: 'generated',
        generationStage: 'complete',
        estimatedCost
      } as any);
      
      const generationTime = Math.round((Date.now() - startTime) / 1000);
      
      return {
        requestId: this.requestId,
        designSpec,
        floorPlan2D,
        views3D,
        furnishedLayouts,
        estimatedCost,
        generationTime
      };
      
    } catch (error) {
      console.error('Design generation error:', error);
      
      this.updateProgress('error', 0, 'Failed to generate design');
      
      if (this.requestId) {
        await db.updateCustomizationRequest(this.requestId, {
          status: 'error',
          generationStage: 'error'
        } as any);
      }
      
      throw error;
    }
  }
  
  private calculateCost(designSpec: DesignSpec): number {
    // Base cost calculation
    const basePricePerSqFt = 150; // $150 per sq ft
    const baseCost = designSpec.metadata.totalSquareFootage * basePricePerSqFt;
    
    // Style multipliers
    const styleMultipliers: Record<string, number> = {
      'Modern': 1.2,
      'Traditional': 1.0,
      'Contemporary': 1.15,
      'Rustic': 1.1,
      'Mediterranean': 1.25
    };
    
    const styleMultiplier = styleMultipliers[designSpec.metadata.style] || 1.0;
    
    // Complex features add cost
    const complexFeatures = designSpec.exterior.exteriorFeatures.length * 5000;
    
    return Math.round(baseCost * styleMultiplier + complexFeatures);
  }
}

// WebSocket-based progress updates (optional)
export class ProgressNotifier {
  private connections: Map<number, any> = new Map(); // userId -> websocket
  
  register(userId: number, ws: any) {
    this.connections.set(userId, ws);
  }
  
  unregister(userId: number) {
    this.connections.delete(userId);
  }
  
  notify(userId: number, progress: GenerationProgress) {
    const ws = this.connections.get(userId);
    if (ws && ws.readyState === 1) { // OPEN
      ws.send(JSON.stringify({
        type: 'design_progress',
        data: progress
      }));
    }
  }
}
```

**API Sequence**:
1. `generateDesignSpec()` → LLM API (1-2 calls)
2. `generate2DFloorPlan()` → LLM API + Storage (2 calls)
3. `generateAll3DViews()` → Image Gen API × 4 (parallel)
4. `generateAllInteriorRenders()` → Image Gen API × 7 (batched)
5. Database updates throughout process

**Total API Calls**: 15-18 external API calls per complete design generation

---

### Step 5.2: Update Database Schema

**Migration File**: `drizzle/0006_ai_design_fields.sql`

```sql
-- Add new columns to customizationRequests table
ALTER TABLE customizationRequests ADD COLUMN prompt TEXT;
ALTER TABLE customizationRequests ADD COLUMN designSpec TEXT; -- JSON
ALTER TABLE customizationRequests ADD COLUMN floorPlan2dSvg TEXT;
ALTER TABLE customizationRequests ADD COLUMN floorPlan2dImageUrl TEXT;
ALTER TABLE customizationRequests ADD COLUMN view3dExteriorUrls TEXT; -- JSON array
ALTER TABLE customizationRequests ADD COLUMN furnishedLayoutUrls TEXT; -- JSON array
ALTER TABLE customizationRequests ADD COLUMN generationStage TEXT DEFAULT 'pending';
ALTER TABLE customizationRequests ADD COLUMN estimatedCost REAL;
ALTER TABLE customizationRequests ADD COLUMN generationTime INTEGER; -- seconds
```

**Update Schema**: `drizzle/schema.ts`

```typescript
export const customizationRequests = sqliteTable("customizationRequests", {
  // ... existing fields ...
  prompt: text("prompt"),
  designSpec: text("designSpec"), // JSON DesignSpec
  floorPlan2dSvg: text("floorPlan2dSvg"),
  floorPlan2dImageUrl: text("floorPlan2dImageUrl"),
  view3dExteriorUrls: text("view3dExteriorUrls"), // JSON array
  furnishedLayoutUrls: text("furnishedLayoutUrls"), // JSON array
  generationStage: text("generationStage", { 
    enum: ['prompt', 'spec', '2d', '3d', 'furnished', 'complete', 'error'] 
  }).default('prompt'),
  estimatedCost: real("estimatedCost"),
  generationTime: integer("generationTime"), // seconds
  // ... existing fields ...
});
```

**Run Migration**:
```bash
npm run db:push
```

---

### Step 5.3: tRPC API Endpoints

**Update**: `server/routers.ts`

```typescript
import { AIDesignOrchestrator } from "./services/aiDesignOrchestrator";
import { generate3DExteriorView } from "./services/rendering3DService";
import { generate3DInteriorRender } from "./services/interiorRenderingService";

// Add to existing customization router
customization: router({
  // ... existing endpoints ...
  
  // New: Complete AI-powered design generation
  generateComplete: protectedProcedure
    .input(z.object({
      prompt: z.string().min(10, "Prompt must be at least 10 characters"),
      bedrooms: z.number().min(1).max(10).optional(),
      bathrooms: z.number().min(1).max(10).optional(),
      squareFootage: z.number().min(500).max(10000).optional(),
      style: z.enum(['Modern', 'Traditional', 'Contemporary', 'Rustic', 'Mediterranean']).optional(),
      budget: z.string().optional(),
      specialRequirements: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const orchestrator = new AIDesignOrchestrator(ctx.user.id);
      
      const result = await orchestrator.generateCompleteDesign({
        prompt: input.prompt,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        squareFootage: input.squareFootage,
        style: input.style,
        budget: input.budget,
        specialRequirements: input.specialRequirements
      });
      
      return result;
    }),
  
  // Get generation progress
  getProgress: protectedProcedure
    .input(z.object({ requestId: z.number() }))
    .query(async ({ ctx, input }) => {
      const request = await db.getCustomizationRequestById(input.requestId);
      
      if (!request || request.userId !== ctx.user.id) {
        throw new Error("Request not found");
      }
      
      return {
        stage: request.generationStage || 'pending',
        status: request.status,
        designSpec: request.designSpec ? JSON.parse(request.designSpec) : null,
        floorPlan2dImageUrl: request.floorPlan2dImageUrl,
        view3dExteriorUrls: request.view3dExteriorUrls ? JSON.parse(request.view3dExteriorUrls) : [],
        furnishedLayoutUrls: request.furnishedLayoutUrls ? JSON.parse(request.furnishedLayoutUrls) : [],
        estimatedCost: request.estimatedCost
      };
    }),
  
  // Regenerate specific view
  regenerateView: protectedProcedure
    .input(z.object({
      requestId: z.number(),
      viewType: z.enum(['front', 'back', 'side-left', 'side-right', 'aerial', 'perspective'])
    }))
    .mutation(async ({ ctx, input }) => {
      const request = await db.getCustomizationRequestById(input.requestId);
      
      if (!request || request.userId !== ctx.user.id) {
        throw new Error("Request not found");
      }
      
      const designSpec = JSON.parse(request.designSpec!);
      const newView = await generate3DExteriorView(designSpec, input.viewType);
      
      // Update stored views
      const views = JSON.parse(request.view3dExteriorUrls || '[]');
      const existingIndex = views.findIndex((v: any) => v.type === input.viewType);
      
      if (existingIndex >= 0) {
        views[existingIndex] = { type: newView.viewType, url: newView.imageUrl };
      } else {
        views.push({ type: newView.viewType, url: newView.imageUrl });
      }
      
      await db.updateCustomizationRequest(input.requestId, {
        view3dExteriorUrls: JSON.stringify(views)
      } as any);
      
      return newView;
    }),
  
  // Export to PDF
  exportToPDF: protectedProcedure
    .input(z.object({ requestId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const request = await db.getCustomizationRequestById(input.requestId);
      
      if (!request || request.userId !== ctx.user.id) {
        throw new Error("Request not found");
      }
      
      // Use PDFKit or similar to generate PDF
      const pdfUrl = await generateDesignPDF(request);
      
      return { pdfUrl };
    }),
}),
```

---

### Step 5.4: Frontend Integration

**Update**: `app/(tabs)/customization.tsx`

```typescript
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function CustomizationScreen() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [requestId, setRequestId] = useState<number | null>(null);
  
  const generateMutation = trpc.customization.generateComplete.useMutation();
  const progressQuery = trpc.customization.getProgress.useQuery(
    { requestId: requestId! },
    { 
      enabled: !!requestId && isGenerating,
      refetchInterval: 2000 // Poll every 2 seconds
    }
  );
  
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please enter a design prompt");
      return;
    }
    
    setIsGenerating(true);
    
    try {
      const result = await generateMutation.mutateAsync({ prompt });
      setRequestId(result.requestId);
      
      // Wait for completion
      // progressQuery will automatically poll
      
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Failed to generate design");
      setIsGenerating(false);
    }
  };
  
  // Show progress
  const progress = progressQuery.data;
  
  if (isGenerating && progress) {
    return (
      <View>
        <Text>Stage: {progress.stage}</Text>
        <ProgressBar progress={getProgressPercent(progress.stage)} />
        
        {progress.stage === 'complete' && (
          <View>
            <Image source={{ uri: progress.floorPlan2dImageUrl }} />
            {progress.view3dExteriorUrls.map(view => (
              <Image key={view.type} source={{ uri: view.url }} />
            ))}
          </View>
        )}
      </View>
    );
  }
  
  return (
    <View>
      <TextInput
        placeholder="Describe your dream house..."
        value={prompt}
        onChangeText={setPrompt}
        multiline
      />
      <Button title="Generate Design" onPress={handleGenerate} />
    </View>
  );
}

function getProgressPercent(stage: string): number {
  const stages = { prompt: 5, spec: 25, '2d': 45, '3d': 70, furnished: 85, complete: 100 };
  return stages[stage as keyof typeof stages] || 0;
}
```

---

## Additional Modules & Utilities

### PDF Generation Service

**File**: `server/services/pdfExportService.ts`

```typescript
import PDFDocument from 'pdfkit';
import { storagePut } from '../storage';

export async function generateDesignPDF(request: any): Promise<string> {
  const doc = new PDFDocument({ size: 'LETTER' });
  const chunks: Buffer[] = [];
  
  doc.on('data', chunk => chunks.push(chunk));
  
  // Cover page
  doc.fontSize(24).text('Custom House Design', { align: 'center' });
  doc.fontSize(12).text(`Request #${request.id}`, { align: 'center' });
  
  // Design specifications
  doc.addPage();
  doc.fontSize(18).text('Design Specifications');
  const spec = JSON.parse(request.designSpec);
  doc.fontSize(12).text(`Bedrooms: ${spec.metadata.bedrooms}`);
  doc.text(`Bathrooms: ${spec.metadata.bathrooms}`);
  doc.text(`Square Footage: ${spec.metadata.totalSquareFootage}`);
  
  // Add floor plan image
  if (request.floorPlan2dImageUrl) {
    doc.addPage();
    doc.image(request.floorPlan2dImageUrl, { fit: [500, 600] });
  }
  
  // Add 3D views
  const views = JSON.parse(request.view3dExteriorUrls || '[]');
  for (const view of views) {
    doc.addPage();
    doc.fontSize(16).text(`${view.type} View`);
    doc.image(view.url, { fit: [500, 600] });
  }
  
  doc.end();
  
  return new Promise((resolve, reject) => {
    doc.on('end', async () => {
      const pdfBuffer = Buffer.concat(chunks);
      const filename = `design-${request.id}-${Date.now()}.pdf`;
      const url = await storagePut(filename, pdfBuffer, 'application/pdf');
      resolve(url);
    });
    doc.on('error', reject);
  });
}
```

**Add Dependency**:
```json
{
  "dependencies": {
    "pdfkit": "^0.15.0",
    "@types/pdfkit": "^0.13.4"
  }
}
```

---

## Summary: Complete API Call Flow

### Single Complete Design Generation:

1. **User Input** → Frontend sends prompt
2. **tRPC**: `customization.generateComplete`
3. **Orchestrator starts**:
   - LLM API call #1: Generate design spec (4000 tokens)
   - LLM API call #2: Validate/refine (if needed)
   - LLM API call #3: Generate SVG floor plan (8000 tokens)
   - Storage API: Upload 2D floor plan PNG
   - Image Gen API calls #1-4: Generate 4 exterior views (parallel)
   - Storage API: Upload 4 exterior images
   - Image Gen API calls #5-11: Generate 7 interior renders (batched 3 at a time)
   - Storage API: Upload 7 interior images
   - Database: Multiple update operations
4. **Return**: Complete design package with all URLs
5. **Frontend**: Display gallery of all generated images

**Total External API Calls**: ~15-18
**Estimated Time**: 2-4 minutes
**Estimated Cost per Design**: $3-8 (depending on model rates)

---

This plan provides the complete technical implementation with all services, APIs, and modules needed to build your AI-powered custom house design system.
