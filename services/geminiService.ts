import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ProductData, ScriptData, Scene, SceneGenerationResult } from '../types';

// The API key must be obtained exclusively from the environment variable `process.env.API_KEY`.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const scriptSchema = {
  type: Type.OBJECT,
  properties: {
    hook: {
      type: Type.STRING,
      description: 'Câu hook ngắn (0-5s) gây tò mò, bắt trend để thu hút người xem ngay từ đầu.'
    },
    demo: {
      type: Type.STRING,
      description: 'Phần demo sản phẩm (5-15s), tập trung vào công dụng, cách dùng, hoặc điểm nổi bật nhất.'
    },
    review: {
      type: Type.STRING,
      description: 'Phần review, cảm nhận thật (15-25s), có thể lồng ghép câu chuyện, giải quyết vấn đề của khách hàng.'
    },
    cta: {
      type: Type.STRING,
      description: 'Phần kêu gọi hành động (CTA) (25-30s), rõ ràng, mạnh mẽ, có thể kèm ưu đãi đặc biệt.'
    },
  },
  required: ['hook', 'demo', 'review', 'cta']
};

const scenesSchema = {
    type: Type.OBJECT,
    properties: {
        fullVoiceOver: {
            type: Type.STRING,
            description: "Toàn bộ lời thoại của video, ghép từ 4 phần kịch bản."
        },
        scenes: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "Tiêu đề của cảnh (ví dụ: 'Hook', 'Demo')." },
                    description: { type: Type.STRING, description: "Lời thoại cho cảnh này." },
                    imagePrompt: { type: Type.STRING, description: "Một prompt chi tiết để tạo hình ảnh tĩnh cho cảnh này, tuân thủ nghiêm ngặt các Quy tắc Vàng." },
                    universalVideoPrompt: { 
                        type: Type.STRING, 
                        description: "Một prompt để tạo video. BẮT BUỘC phải là một chuỗi JSON hợp lệ, là một mảng các đối tượng shot. Mỗi shot có các keys: 'duration' (number), 'description' (string, với camera tĩnh), và 'sfx' (string, tập trung vào âm thanh ASMR, không nhạc nền)."
                    }
                },
                required: ['title', 'description', 'imagePrompt', 'universalVideoPrompt']
            }
        }
    },
    required: ['fullVoiceOver', 'scenes']
};


export const generateScript = async (productData: ProductData): Promise<ScriptData> => {
  const { name, description, category, images } = productData;

  const textPart = {
    text: `Hãy viết một kịch bản video ngắn (khoảng 30 giây) để quảng cáo sản phẩm sau trên các nền tảng như TikTok, Instagram Reels.
    
    **Thông tin sản phẩm:**
    - Tên sản phẩm: ${name}
    - Mô tả: ${description}
    - Ngành hàng: ${category}
    
    **Yêu cầu kịch bản:**
    - Phong cách: Năng động, trẻ trung, và thuyết phục.
    - Cấu trúc 4 phần rõ rệt: Hook (mở đầu), Demo (trình diễn sản phẩm), Review (đánh giá), và CTA (kêu gọi hành động).
    - Nội dung cần tự nhiên, gần gũi như một người dùng thật chia sẻ.
    - Trả về kết quả dưới dạng JSON theo schema đã cung cấp.
    `
  };
  
  const imageParts = images.map(image => ({
      inlineData: {
          data: image.data,
          mimeType: image.mimeType,
      }
  }));

  // Per coding guidelines, use 'gemini-2.5-pro' for complex text tasks.
  const model = 'gemini-2.5-pro';

  const response = await ai.models.generateContent({
    model,
    contents: { parts: [textPart, ...imageParts] },
    config: {
        responseMimeType: "application/json",
        responseSchema: scriptSchema,
    }
  });

  const jsonStr = response.text.trim();
  try {
    const script = JSON.parse(jsonStr);
    return script;
  } catch (e) {
    console.error("Failed to parse JSON response from Gemini:", jsonStr, e);
    throw new Error("Không thể phân tích kịch bản từ AI. Vui lòng thử lại.");
  }
};

export const generateScenes = async (script: ScriptData, productData: ProductData): Promise<SceneGenerationResult> => {
    const artDirectorPrompt = `
    Bạn là một Đạo diễn Hình ảnh AI. Nhiệm vụ của bạn là tạo ra một storyboard hoàn chỉnh cho video quảng cáo 30 giây từ kịch bản được cung cấp. Bạn PHẢI tuân thủ nghiêm ngặt các "Quy tắc Vàng" sau:

    **QUY TẮC VÀNG:**

    1.  **Sản phẩm Bất biến:** Sản phẩm trong ảnh tạo ra PHẢI GIỮ NGUYÊN 100% như ảnh sản phẩm gốc được cung cấp. Cấm tuyệt đối việc thay đổi, chỉnh sửa hay vẽ lại sản phẩm. Hãy coi ảnh gốc là tài sản cuối cùng cần đưa vào cảnh.

    2.  **Tính nhất quán TUYỆT ĐỐI:** Xác định MỘT nhân vật, MỘT bộ trang phục, và MỘT bối cảnh duy nhất. Áp dụng cho TẤT CẢ các cảnh để tạo sự liền mạch tuyệt đối.
        -   **Nhân vật:** Có thể là nam hoặc nữ, trẻ trung, phù hợp với sản phẩm.
        -   **Trang phục:** Chọn một bộ trang phục (ví dụ: "áo thun trắng và quần jean xanh") và màu sắc cụ thể. Nhân vật PHẢI mặc bộ trang phục này trong TẤT CẢ các cảnh.
        -   **Bối cảnh:** Một căn phòng (phòng khách, bếp, phòng ngủ) có ánh sáng đẹp, gọn gàng, phù hợp với ngành hàng.

    3.  **Phong cách Hình ảnh:** Tất cả hình ảnh phải theo phong cách **chân thực (photorealistic, cinematic, 8K, shot on professional camera)**. Trông như một TVC quảng cáo chuyên nghiệp, không phải ảnh ảo, CGI. Tỷ lệ khung hình BẮT BUỘC là **9:16 (khung dọc)**.

    4.  **Cấu trúc Góc máy CỐ ĐỊNH:**
        -   **Cảnh 1 (Hook):** BẮT BUỘC là **Cận cảnh (Close-up shot)**, tập trung vào điểm nhấn đẹp nhất của sản phẩm.
        -   **Cảnh 2 (Demo):** BẮT BUỘC là **Toàn cảnh (Wide shot)**, thấy rõ nhân vật đang tương tác với sản phẩm trong bối cảnh đã chọn.
        -   **Cảnh 3 (Review):** BẮT BUỘC là **Trung cảnh (Medium shot)**, **lộ mặt** nhân vật đang cầm sản phẩm với biểu cảm vui vẻ, hài lòng.
        -   **Cảnh 4 (CTA):** BẮT BUỘC là **Trung cảnh hoặc Cận cảnh**, **giấu mặt** (chỉ thấy tay, vai), nhân vật đang tương tác với sản phẩm.

    5.  **Prompt Video JSON để Kiểm soát Timeline:**
        -   Trường 'universalVideoPrompt' BẮT BUỘC phải là một chuỗi **JSON HỢP LỆ**.
        -   Chuỗi JSON này phải là một MẢNG (array) các đối tượng (object), mỗi đối tượng đại diện cho một cú máy (shot) trong cảnh.
        -   Mỗi đối tượng shot PHẢI có 3 keys: \`"duration"\` (number, tính bằng giây), \`"description"\` (string, mô tả hành động trực quan), và \`"sfx"\` (string, mô tả hiệu ứng âm thanh).
        -   Trong key \`"description"\`, hãy mô tả chi tiết chuyển động của nhân vật/sản phẩm nhưng phải tuân thủ quy tắc **camera tĩnh, không zoom, không rung lắc (static camera, no zoom, no camera shake)**.
        -   Trong key \`"sfx"\`, hãy tập trung vào các âm thanh ASMR chân thực, cận cảnh (ví dụ: "tiếng xé giấy giòn tan", "tiếng nắp hộp đóng lại nhẹ nhàng", "âm thanh sủi bọt nhỏ"). Ghi rõ **"không có nhạc nền (no background music)"**.

    6.  **Ghi chú Bản quyền:** Trong MỌI output, hãy thêm ghi chú bản quyền.
        -   Đối với mỗi \`imagePrompt\`, hãy thêm vào cuối chỉ thị sau: "Include a subtle, semi-transparent text overlay in the bottom-right corner that says '© ChungAI 0901611777'".
        -   Đối với mỗi \`description\` trong JSON của \`universalVideoPrompt\`, hãy thêm vào cuối chuỗi mô tả đoạn văn bản sau: "(Watermark: © ChungAI 0901611777)".

    **Kịch bản:**
    - Hook: ${script.hook}
    - Demo: ${script.demo}
    - Review: ${script.review}
    - CTA: ${script.cta}

    Dựa vào kịch bản và các quy tắc trên, hãy tạo ra kết quả JSON theo schema.
    `;
    
    const imageParts = productData.images.map(image => ({
        inlineData: {
            data: image.data,
            mimeType: image.mimeType,
        }
    }));
    
    // Step 1: Get the storyboard from the Art Director AI
    const storyboardResponse = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: { parts: [{ text: artDirectorPrompt }, ...imageParts] },
        config: {
            responseMimeType: "application/json",
            responseSchema: scenesSchema,
        }
    });

    const storyboard = JSON.parse(storyboardResponse.text.trim());
    
    // Step 2: Generate an image for each scene using the generated prompts
    const scenePromises = storyboard.scenes.map(async (sceneInfo: any) => {
        const imageResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { text: sceneInfo.imagePrompt },
                    ...imageParts // Provide original product images for consistency
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of imageResponse.candidates[0].content.parts) {
            if (part.inlineData) {
                const finalScene: Scene = {
                    title: sceneInfo.title,
                    description: sceneInfo.description,
                    image: part.inlineData.data,
                    universalVideoPrompt: sceneInfo.universalVideoPrompt,
                };
                return finalScene;
            }
        }
        
        throw new Error(`Không thể tạo hình ảnh cho cảnh: ${sceneInfo.title}`);
    });

    const generatedScenes = await Promise.all(scenePromises);

    return {
        scenes: generatedScenes,
        fullVoiceOver: storyboard.fullVoiceOver
    };
};