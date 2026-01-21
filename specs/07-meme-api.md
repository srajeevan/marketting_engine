# 07 - Meme Generator API Integration

## Provider: memegen.link
We utilize [memegen.link](https://api.memegen.link/docs/) for programmatic meme creation.

## Implementation Details
1. **Template Discovery**:
   - Fetch available templates from `https://api.memegen.link/templates`.
   - Map `template.id` to our `MemeTemplate` UI.

2. **Image Generation**:
   - Format: `https://api.memegen.link/images/{template_id}/{top_text}/{bottom_text}.png`.
   - Text Encoding: Must replace spaces with `_` or `-` and handle special characters (e.g., `?` -> `~q`).

3. **AI Synergy**:
   - Gemini 3 Flash generates the `top` and `bottom` strings based on the product's value prop.
   - The strings are then piped into the memegen URL structure.

4. **Caching**:
   - Generated URLs are stored in the `ScheduledPost` object to ensure the image persists in the queue.
